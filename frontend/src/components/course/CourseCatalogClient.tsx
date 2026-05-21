"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getAssetUrl, getUserProgress, getSubjects, getPlaylists, getSubjectEnrollments, enrollSubject, unenrollSubject, sendOtp } from '@/services/api';
import type { Subject, Playlist } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, SlidersHorizontal, ChevronDown, ChevronLeft, ChevronRight, Sparkles, PlayCircle, BookOpen, Filter, Layers, Loader2, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Progress } from "@/components/ui/progress";
import CourseCard from '@/components/common/CourseCard';
import { Badge } from '@/components/ui/badge';
import { slugify } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface CourseCatalogClientProps {
    initialSubjects: Subject[];
    initialPlaylists: Playlist[];
    initialUserProgress?: any[];
}

const CATEGORIES = ["All", "Frontend", "Backend", "App Development", "Web Development", "Cyber Security"];
const SKILL_LEVELS = ["All Levels", "Beginner", "Intermediate", "Advanced"];

export default function CourseCatalogClient({ initialSubjects, initialPlaylists, initialUserProgress = [] }: CourseCatalogClientProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const navigate = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
    const [playlists, setPlaylists] = useState<Playlist[]>(initialPlaylists);
    const [userProgress, setUserProgress] = useState<any[]>(initialUserProgress);
    const [isLoading, setIsLoading] = useState(initialSubjects.length === 0);
    const [activeCategory, setActiveCategory] = useState("All");
    const [activeLevel, setActiveLevel] = useState("All Levels");
    const [sortBy, setSortBy] = useState("Newest");
    const [searchQuery, setSearchQuery] = useState("");
    const [onlyWithCertificates, setOnlyWithCertificates] = useState(false);
    const [subjectEnrollments, setSubjectEnrollments] = useState<any[]>([]);
    const [isActionLoading, setIsActionLoading] = useState<string | null>(null);
    const [programSearchQuery, setProgramSearchQuery] = useState("");
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [pendingSubjectId, setPendingSubjectId] = useState<string | null>(null);
    const sliderRef = useRef<HTMLDivElement>(null);

    const scrollPrograms = (direction: 'left' | 'right') => {
        if (sliderRef.current) {
            const { scrollLeft, clientWidth } = sliderRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 1.1 : scrollLeft + clientWidth / 1.1;
            sliderRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        if (initialSubjects.length === 0 || initialPlaylists.length === 0) {
            loadCatalogData();
        }
    }, [initialSubjects.length, initialPlaylists.length]);

    const loadCatalogData = async () => {
        setIsLoading(true);
        try {
            const [subjectsData, playlistsData] = await Promise.all([
                getSubjects(),
                getPlaylists()
            ]);
            setSubjects(subjectsData || []);
            setPlaylists(playlistsData || []);
        } catch (error) {
            console.error("Failed to load catalog data", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user && userProgress.length === 0) {
            getUserProgress(user.id, true).then(data => {
                if (Array.isArray(data)) {
                    setUserProgress(data);
                }
            }).catch(err => {
                console.error("Failed to load user progress in catalog", err);
            });
        }
    }, [user, userProgress.length]);

    useEffect(() => {
        const cat = searchParams.get('category');
        if (cat) {
            setActiveCategory(cat);
        }

        const hasCert = searchParams.get('certificate');
        if (hasCert === 'true') {
            setOnlyWithCertificates(true);
        }
    }, [searchParams]);

    useEffect(() => {
        if (user) {
            getSubjectEnrollments(user.id).then(data => {
                if (Array.isArray(data)) {
                    setSubjectEnrollments(data);
                }
            }).catch(console.error);
        }
    }, [user]);

    const handleEnrollSubject = async (subjectId: string) => {
        if (!user) { navigate.push('/login'); return; }
        setPendingSubjectId(subjectId);
        setOtpSent(false);
        setIsOtpModalOpen(true);
    };

    const handleSendOtp = async () => {
        if (!user) return;
        setIsSendingOtp(true);
        try {
            await sendOtp(user.id);
            setOtpSent(true);
            toast({ title: "OTP Sent", description: "Verification code sent to your registered email." });
        } catch (error: any) {
            toast({ title: "Error", description: error.message || "Failed to send OTP", variant: "destructive" });
        } finally {
            setIsSendingOtp(false);
        }
    };

    const handleConfirmEnrollSubject = async () => {
        if (!user || !pendingSubjectId) return;
        setIsActionLoading(pendingSubjectId);
        try {
            const res = await enrollSubject(user.id, pendingSubjectId, otp);
            if (res.error) {
                 toast({ title: "Enrollment Failed", description: res.error.message || "Something went wrong.", variant: "destructive" });
                 return;
            }
            toast({ title: "Enrolled Successfully!", description: "You've unlocked all courses in this program." });
            setSubjectEnrollments(prev => [...prev, { subjectId: pendingSubjectId }]);
            setIsOtpModalOpen(false);
            setOtp("");
        } catch (err: any) {
             toast({ title: "Error", description: "Failed to verify enrollment", variant: "destructive" });
        } finally {
            setIsActionLoading(null);
        }
    };

    const enrolledPlaylists = useMemo(() => {
        const list = playlists.filter(p => 
            userProgress.some(up => up.playlist_id === p.id) &&
            !subjectEnrollments.some(se => se.subject_id === p.subject_id || se.id === p.subject_id)
        );
        // Sort by ID descending (Newest first)
        list.sort((a, b) => (b.id > a.id ? 1 : -1));
        return list.slice(0, 3);
    }, [playlists, userProgress, subjectEnrollments]);

    const discoverPlaylists = useMemo(() => {
        return playlists.filter(p => 
            !userProgress.some(up => up.playlist_id === p.id) &&
            !subjectEnrollments.some(se => se.subject_id === p.subject_id || se.id === p.subject_id)
        );
    }, [playlists, userProgress, subjectEnrollments]);

    const handleCategoryChange = (category: string) => {
        setActiveCategory(category);
        const params = new URLSearchParams(window.location.search);
        if (category === "All") {
            params.delete('category');
        } else {
            params.set('category', category);
        }
        window.history.replaceState(null, '', `${pathname}?${params.toString()}`);
    };

    const filteredAndSortedDiscover = useMemo(() => {
        let result = [...discoverPlaylists];
        
        const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '');

        if (searchQuery) {
            const q = normalize(searchQuery);
            result = result.filter(p => 
                normalize(p.title).includes(q) || 
                normalize(p.description || "").includes(q)
            );
        }

        if (activeCategory !== "All") {
            const cat = normalize(activeCategory);
            result = result.filter(p => {
                const subject = subjects.find(s => s.id === p.subject_id);
                const subjName = subject ? normalize(subject.name) : '';
                const playlistTitle = normalize(p.title);
                
                return subjName.includes(cat) || playlistTitle.includes(cat);
            });
        }

        if (activeLevel !== "All Levels") {
            result = result.filter(p => (p as any).level === activeLevel);
        }

        if (onlyWithCertificates) {
            result = result.filter(p => p.has_certificate === true);
        }

        if (sortBy === "Newest") {
            result.sort((a, b) => (b.id > a.id ? 1 : -1));
        } else if (sortBy === "Popular") {
            result.sort((a, b) => (b.video_count || 0) - (a.video_count || 0));
        }

        return result;
    }, [discoverPlaylists, activeCategory, activeLevel, sortBy, subjects, searchQuery]);

    const filteredSubjects = useMemo(() => {
        let result = subjects.filter(s => (s as any).show_as_course === true && !subjectEnrollments.some(e => e.subject_id === s.id || e.id === s.id));
        
        const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '');
        
        if (onlyWithCertificates) {
            result = result.filter(s => s.has_certificate === true);
        }

        if (programSearchQuery) {
            const q = normalize(programSearchQuery);
            result = result.filter(s => normalize(s.name).includes(q) || normalize(s.description || "").includes(q));
        }
        
        if (activeCategory !== "All") {
            const cat = normalize(activeCategory);
            result = result.filter(s => normalize(s.name).includes(cat));
        }
        
        result.sort((a, b) => (b.id > a.id ? 1 : -1));
        
        return result;
    }, [subjects, subjectEnrollments, programSearchQuery, activeCategory]);

    return (
        <div className="space-y-16">
            {/* My Learning Section */}
            {user && enrolledPlaylists.length > 0 && (
                <section className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <PlayCircle size={24} />
                            </div>
                            <h2 className="text-2xl font-black tracking-tight text-slate-900">My Learning</h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {enrolledPlaylists.map(playlist => {
                            const playlistProgress = userProgress.filter(p => p.playlist_id === playlist.id);
                            const completedVideos = playlistProgress.filter(p => p.completed === 1 || p.completed === true).length;
                            const totalVideos = playlist.video_count || 1;
                            const progressPercentage = (completedVideos / totalVideos) * 100;

                            return (
                                <div key={playlist.id} className="group bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500">
                                    <div className="flex gap-5">
                                        <div className="w-32 h-32 rounded-2xl overflow-hidden shrink-0 border border-slate-100 bg-slate-50 flex items-center justify-center">
                                            <img
                                                src={getAssetUrl(playlist.thumbnail_url)}
                                                alt={playlist.title}
                                                className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0 flex flex-col justify-center gap-2">
                                             <h3 className="font-black text-slate-900 leading-tight group-hover:text-primary transition-colors line-clamp-2">{playlist.title.replace(/&amp;/g, '&')}</h3>
                                            <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                <span className="flex items-center gap-1"><BookOpen size={10} /> {playlist.video_count} Lectures</span>
                                            </div>
                                            <div className="space-y-1.5 pt-1">
                                                <div className="flex items-center justify-between text-[10px] font-extrabold uppercase">
                                                    <span className="text-slate-400">Progress</span>
                                                    <span className="text-primary">{Math.round(progressPercentage)}%</span>
                                                </div>
                                                <Progress value={progressPercentage} className="h-1.5 bg-slate-100" />
                                            </div>
                                        </div>
                                    </div>
                                    <Button
                                        className="w-full mt-6 h-12 rounded-2xl bg-slate-900 hover:bg-primary font-bold shadow-lg shadow-slate-200 transition-all active:scale-95"
                                        onClick={() => navigate.push(`/playlist/${slugify(playlist.title)}-${playlist.id}`)}
                                    >
                                        Continue Learning
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Programs & Semesters Section */}
            {filteredSubjects.length > 0 && (
                <section className="space-y-6 pt-8 border-t border-slate-100 relative group/slider">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-600">
                                <Sparkles size={24} />
                            </div>
                            <div className="space-y-1">
                                <h2 className="text-2xl font-black tracking-tight text-slate-900">Programs & Semesters</h2>
                                <p className="text-xs text-slate-500 font-medium">Enroll in full subject bundles to unlock all lectures at once.</p>
                            </div>
                        </div>
                        
                        <div className="relative w-full md:w-72">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <Input 
                                placeholder="Search programs..." 
                                className="pl-9 h-10 rounded-xl bg-slate-50/50 border-slate-100 focus:bg-white text-sm"
                                value={programSearchQuery}
                                onChange={(e) => setProgramSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="relative">
                        <div ref={sliderRef} className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4">
                            {filteredSubjects.map(subject => {
                                const subjectPlaylists = playlists.filter(p => p.subject_id === subject.id);

                                return (
                                    <div key={subject.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] flex-shrink-0 snap-start bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col justify-between">
                                    <div className="space-y-4">
                                        <div className="w-full h-40 rounded-2xl overflow-hidden bg-slate-50 relative border border-slate-100">
                                            {subject.image_url ? (
                                                <img src={getAssetUrl(subject.image_url)} alt={subject.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                            ) : (
                                                <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                                                    <Layers size={40} />
                                                </div>
                                            )}
                                            <Badge className="absolute top-4 right-4 bg-amber-500 text-white font-black uppercase text-[9px] tracking-wider">Bundle</Badge>
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="font-black text-lg text-slate-900 leading-tight">{subject.name.replace(/&amp;/g, '&')}</h3>
                                            <p className="text-slate-500 text-xs line-clamp-2">{subject.description || "Full program curriculum."}</p>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-1">
                                            <Layers size={12} fill="currentColor" className="text-amber-500" /> {subjectPlaylists.length} Playlists Included
                                        </div>
                                    </div>
                                    <Button
                                        className="w-full mt-6 h-12 rounded-2xl font-bold shadow-lg transition-all active:scale-95 bg-slate-900 hover:bg-amber-500 text-white shadow-slate-200"
                                        onClick={() => navigate.push(`/courses/${slugify(subject.name)}-${subject.id}`)}
                                    >
                                        View Full Program
                                    </Button>
                                </div>
                            );
                        })}
                    </div>

                        {filteredSubjects.length > 3 && (
                            <>
                                <button 
                                    onClick={() => scrollPrograms('left')}
                                    aria-label="Scroll left"
                                    className="absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-primary hover:scale-110 transition-all z-10 opacity-0 group-hover/slider:opacity-100"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button 
                                    onClick={() => scrollPrograms('right')}
                                    aria-label="Scroll right"
                                    className="absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-primary hover:scale-110 transition-all z-10 opacity-0 group-hover/slider:opacity-100"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </>
                        )}
                    </div>
                </section>
            )}

            {/* Discover Section */}
            <section className="space-y-8 pt-8 border-t border-slate-100">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black tracking-tight text-slate-900">Explore Courses</h2>
                        <p className="text-slate-500 font-medium">
                            {filteredAndSortedDiscover.length} courses found
                        </p>
                    </div>

                    <div className="w-full md:max-w-md relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                        <Input
                            placeholder="Search resources..."
                            className="h-14 pl-12 pr-4 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary shadow-sm text-base"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex flex-col xl:flex-row gap-4 items-start xl:items-center sticky top-20 z-30 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-100 p-4 shadow-sm">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 mr-2 text-slate-400">
                            <Filter size={16} />
                            <span className="text-xs font-bold uppercase tracking-widest">Filters:</span>
                        </div>
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                onClick={() => handleCategoryChange(cat)}
                                className={`px-6 py-2.5 rounded-2xl text-sm font-bold transition-all ${activeCategory === cat
                                    ? "bg-primary text-white shadow-lg shadow-primary/20 scale-105"
                                    : "bg-white text-slate-600 border border-slate-100 hover:border-primary/30"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}

                        <Button
                            variant="outline"
                            className={`h-11 px-6 rounded-2xl font-bold gap-2 text-sm transition-all ${onlyWithCertificates 
                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-200 scale-105 border-0 hover:bg-emerald-600" 
                                : "bg-white text-slate-600 border-slate-100 hover:border-emerald-200"}`}
                            onClick={() => setOnlyWithCertificates(!onlyWithCertificates)}
                        >
                            <Award size={16} className={onlyWithCertificates ? "text-white" : "text-emerald-500"} />
                            With Certificate
                        </Button>
                    </div>

                    <div className="flex items-center gap-3 w-full xl:w-auto xl:ml-auto">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="h-12 flex-1 xl:flex-none rounded-2xl border-slate-100 font-bold gap-3 px-6 hover:bg-slate-50">
                                    <Layers size={18} className="text-primary" />
                                    Level: {activeLevel}
                                    <ChevronDown size={16} />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="p-2 border-slate-50 rounded-2xl shadow-2xl min-w-[200px]">
                                {SKILL_LEVELS.map(level => (
                                    <DropdownMenuItem
                                        key={level}
                                        onClick={() => setActiveLevel(level)}
                                        className={`h-11 rounded-xl font-bold cursor-pointer ${activeLevel === level ? "bg-primary/5 text-primary" : "text-slate-600"}`}
                                    >
                                        {level}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="h-12 flex-1 xl:flex-none rounded-2xl border-slate-100 font-bold gap-3 px-6 hover:bg-slate-50">
                                    <SlidersHorizontal size={18} className="text-primary" />
                                    Sort: {sortBy}
                                    <ChevronDown size={16} />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="p-2 border-slate-50 rounded-2xl shadow-2xl min-w-[200px]">
                                {["Newest", "Popular"].map(option => (
                                    <DropdownMenuItem
                                        key={option}
                                        onClick={() => setSortBy(option)}
                                        className={`h-11 rounded-xl font-bold cursor-pointer ${sortBy === option ? "bg-primary/5 text-primary" : "text-slate-600"}`}
                                    >
                                        {option}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {(activeCategory !== "All" || activeLevel !== "All Levels" || searchQuery) && (
                            <Button
                                variant="ghost"
                                className="h-12 rounded-2xl font-bold text-slate-600 hover:text-slate-900"
                                onClick={() => {
                                    setActiveCategory("All");
                                    setActiveLevel("All Levels");
                                    setSortBy("Newest");
                                    setSearchQuery("");
                                    setOnlyWithCertificates(false);
                                    const params = new URLSearchParams(window.location.search);
                                    params.delete('category');
                                    params.delete('certificate');
                                    window.history.replaceState(null, '', `${pathname}?${params.toString()}`);
                                }}
                            >
                                Clear
                            </Button>
                        )}
                    </div>
                </div>

                {/* ENROLL BANNER FOR BUNDLE */}
                {(() => {
                    if (activeCategory === "All") return null;
                    const bundleSubject = subjects.find(s => s.name.toLowerCase() === activeCategory.toLowerCase() && (s as any).show_as_course);
                    if (!bundleSubject) return null;
                    const isEnrolled = subjectEnrollments.some(e => e.subject_id === bundleSubject.id || e.id === bundleSubject.id);
                    
                    return (
                        <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-xl shadow-amber-200/20 flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="inline-flex bg-white/20 hover:bg-white/30 text-white border-0 text-[9px] uppercase font-black px-2 py-0.5 rounded">PROGRAM BUNDLE</div>
                                <h3 className="text-xl font-black">{bundleSubject.name}</h3>
                                <p className="text-xs text-white/80 font-medium font-sans">Enroll in this full program to unlock all detailed internal tracks inclusive at once safely.</p>
                            </div>
                            <Button 
                                className={`h-12 px-6 rounded-2xl font-black ${isEnrolled ? "bg-white/20 text-white" : "bg-white text-orange-600 hover:bg-white/90"} shadow-lg active:scale-95 transition-all`}
                                disabled={isActionLoading === bundleSubject.id || isEnrolled}
                                onClick={() => handleEnrollSubject(bundleSubject.id)}
                            >
                                {isActionLoading === bundleSubject.id ? <><Loader2 className="animate-spin mr-2" size={16} /> Enrolling...</> : isEnrolled ? "✓ Enrolled" : "Enroll Full Program"}
                            </Button>
                        </div>
                    );
                })()}

                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i} className="space-y-4">
                                <Skeleton className="aspect-video w-full rounded-2xl" />
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        ))}
                    </div>
                ) : filteredAndSortedDiscover.length > 0 ? (
                    <div className="space-y-12">
                        {(() => {
                            const chunkedRows: any[][] = [[], [], [], []];
                            filteredAndSortedDiscover.forEach((p, index) => {
                                chunkedRows[index % 4].push(p);
                            });

                            return chunkedRows.map((rowPlaylists, rowIndex) => {
                                if (rowPlaylists.length === 0) return null;
                                const rowId = `row-discover-${rowIndex}`;
                                return (
                                    <div key={rowIndex} className="space-y-4 relative group/slider">
                                        <div className="relative">
                                            <div id={rowId} className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-4">
                                                {rowPlaylists.map(playlist => (
                                                    <div key={playlist.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] xl:w-[calc(25%-1.13rem)] flex-shrink-0 snap-start">
                                                        <CourseCard
                                                            playlist={playlist}
                                                            subject={subjects.find(s => s.id === playlist.subject_id)}
                                                            isEnrolled={false}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                            {rowPlaylists.length > 4 && (
                                                <>
                                                    <button 
                                                        onClick={() => {
                                                            const el = document.getElementById(rowId);
                                                            if (el) el.scrollBy({ left: -el.clientWidth / 1.1, behavior: 'smooth' });
                                                        }}
                                                        aria-label="Scroll left"
                                                        className="absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-primary hover:scale-110 transition-all z-10 opacity-0 group-hover/slider:opacity-100"
                                                    >
                                                        <ChevronLeft size={20} />
                                                    </button>
                                                    <button 
                                                        onClick={() => {
                                                            const el = document.getElementById(rowId);
                                                            if (el) el.scrollBy({ left: el.clientWidth / 1.1, behavior: 'smooth' });
                                                        }}
                                                        aria-label="Scroll right"
                                                        className="absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-600 hover:text-primary hover:scale-110 transition-all z-10 opacity-0 group-hover/slider:opacity-100"
                                                    >
                                                        <ChevronRight size={20} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            });
                        })()}
                    </div>
                ) : (
                    <div className="py-32 flex flex-col items-center justify-center text-center space-y-6 bg-slate-50/50 rounded-[4rem] border-2 border-dashed border-slate-100">
                        <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center text-primary">
                            <Search size={40} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900">No courses found</h3>
                        <p className="text-slate-500 max-w-md">
                            Try a different keyword or reset filters to explore all available courses.
                        </p>
                        <Button
                            variant="outline"
                            className="h-12 px-8 rounded-2xl font-bold border-slate-200"
                            onClick={() => {
                                setActiveCategory("All");
                                setSearchQuery("");
                                setOnlyWithCertificates(false);
                            }}
                        >
                            Clear all filters
                        </Button>
                    </div>
                )}
            </section>
        <Dialog open={isOtpModalOpen} onOpenChange={setIsOtpModalOpen}>
            <DialogContent className="rounded-[2rem] bg-slate-900 border border-slate-800 text-white max-w-md p-6 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 -z-10" />
                
                {!otpSent ? (
                    <div className="flex flex-col items-center text-center space-y-4 pt-4">
                        <div className="w-16 h-16 bg-amber-500/10 rounded-3xl flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-lg shadow-amber-500/5">
                            <Sparkles size={32} />
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="text-xl font-black tracking-tight text-white">Unlock Program Bundle</DialogTitle>
                            <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                You are about to enroll into a full program.
                            </p>
                        </div>
                        <div className="bg-slate-800/40 p-3 rounded-2xl border border-slate-800/50 w-full text-left">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Verify identity with:</p>
                            <p className="text-xs font-bold text-white flex items-center gap-1.5 break-all">
                                {user?.email || 'Your registered email'}
                            </p>
                        </div>
                        <div className="flex flex-col w-full gap-2 pt-2">
                            <Button 
                                className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/10 active:scale-95 transition-all"
                                onClick={handleSendOtp}
                                disabled={isSendingOtp}
                            >
                                {isSendingOtp ? <><Loader2 className="animate-spin mr-1.5" size={16} /> Sending...</> : "Send OTP Verification"}
                            </Button>
                            <Button 
                                variant="ghost" 
                                className="w-full h-11 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 font-black text-xs"
                                onClick={() => setIsOtpModalOpen(false)}
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-center space-y-4 pt-4">
                        <div className="w-16 h-16 bg-amber-500/10 rounded-3xl flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-lg shadow-amber-500/5">
                            <Sparkles size={32} />
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="text-xl font-black tracking-tight text-white">Confirm Identity</DialogTitle>
                            <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                We've sent a 6-digit confirmation code to your email for security.
                            </p>
                        </div>

                        <div className="space-y-2 w-full pt-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1 text-left block">Enter 6-Digit Code</label>
                            <input 
                                type="text"
                                maxLength={6}
                                placeholder="000000"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                className="w-full h-12 bg-slate-800/80 border border-slate-700/80 rounded-xl text-center text-2xl font-black tracking-[10px] text-white focus:outline-none focus:border-primary/60 transition-colors"
                            />
                        </div>

                        <div className="flex flex-col w-full gap-2 pt-2">
                            <Button 
                                className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/10 active:scale-95 transition-all"
                                onClick={handleConfirmEnrollSubject}
                                disabled={isActionLoading === pendingSubjectId || otp.length !== 6}
                            >
                                {isActionLoading === pendingSubjectId ? <><Loader2 className="animate-spin mr-1.5" size={16} /> Enrolling...</> : "Confirm Bundle Enrollment"}
                            </Button>
                            <Button 
                                variant="ghost" 
                                className="w-full h-11 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 font-black text-xs"
                                onClick={() => setOtpSent(false)}
                            >
                                Back
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
        </div>
    );
}
