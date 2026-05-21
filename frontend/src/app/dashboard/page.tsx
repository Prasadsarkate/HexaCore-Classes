"use client";

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Award, PlayCircle, Clock, Calendar, CheckCircle2, Search, X, Loader2, AlertCircle, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { getAssetUrl, getUserProgress, getPlaylists, unenrollPlaylist, getSubjects, getSubjectEnrollments, unenrollSubject, sendOtp, getUserDashboardSummary } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { Playlist, Subject } from '@/types/types';
import Image from 'next/image';

export default function Dashboard() {
    const { user, profile } = useAuth();
    const navigate = useRouter();
    
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [subjectEnrollments, setSubjectEnrollments] = useState<any[]>([]);
    const [userProgress, setUserProgress] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [unenrollingId, setUnenrollingId] = useState<string | null>(null);
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [otp, setOtp] = useState("");
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [otpTargetId, setOtpTargetId] = useState<string | null>(null);
    const [otpActionType, setOtpActionType] = useState<'subject' | 'playlist' | null>(null);
    const [otpSent, setOtpSent] = useState(false);
    const [dashboardSummary, setDashboardSummary] = useState<any | null>(null);

    useEffect(() => {
        if (!user) {
            navigate.push('/login?from=/dashboard');
            return;
        }
        loadDashboardData();
    }, [user]);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const [playlistsData, progressData, subjectsData, subjectEnrollmentsData] = await Promise.all([
                getPlaylists(),
                getUserProgress(user?.id || '', true),
                getSubjects(),
                getSubjectEnrollments(user?.id || ''),
            ]);
            setPlaylists(playlistsData || []);
            setUserProgress(Array.isArray(progressData) ? progressData : []);
            setSubjects(subjectsData || []);
            setSubjectEnrollments(Array.isArray(subjectEnrollmentsData) ? subjectEnrollmentsData : []);
            const summary = await getUserDashboardSummary();
            setDashboardSummary(summary || null);
        } catch (err) {
            console.error("Failed to load dashboard statistics:", err);
        } finally {
            setLoading(false);
        }
    };

    const enrolledPlaylists = useMemo(() => {
        return playlists.filter(p => 
            userProgress.some(up => up.playlist_id === p.id) &&
            !subjectEnrollments.some(se => se.subject_id === p.subject_id || se.id === p.subject_id)
        );
    }, [playlists, userProgress, subjectEnrollments]);

    const handleUnenroll = async (playlistId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user) return;

        setOtpTargetId(playlistId);
        setOtpActionType('playlist');
        setOtpSent(false);
        setIsOtpModalOpen(true);
    };

    const handleUnenrollSubject = async (subjectId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user) return;

        setOtpTargetId(subjectId);
        setOtpActionType('subject');
        setOtpSent(false);
        setIsOtpModalOpen(true);
    };

    const handleSendOtp = async () => {
        if (!user) return;
        setIsSendingOtp(true);
        try {
            await sendOtp(user.id);
            setOtpSent(true);
        } catch (err: any) {
            alert("Failed to send OTP: " + (err.message || "Unknown error"));
        } finally {
            setIsSendingOtp(false);
        }
    };

    const handleConfirmUnenroll = async () => {
        if (!user || !otpTargetId || !otpActionType) return;
        setUnenrollingId(otpTargetId);
        try {
            if (otpActionType === 'subject') {
                const { error } = await unenrollSubject(user.id, otpTargetId, otp);
                if (error) throw error;
                setSubjectEnrollments(prev => prev.filter(p => p.subject_id !== otpTargetId && p.id !== otpTargetId));
            } else {
                const { error } = await unenrollPlaylist(user.id, otpTargetId, otp);
                if (error) throw error;
                setUserProgress(prev => prev.filter(p => p.playlist_id !== otpTargetId));
            }
            setIsOtpModalOpen(false);
            setOtp("");
        } catch (err: any) {
            alert("Failed to unenroll: " + (err.message || "Unknown error"));
        } finally {
            setUnenrollingId(null);
            setOtpActionType(null);
        }
    };

    const stats = useMemo(() => {
        const totalCourses = enrolledPlaylists.length;
        const completedVideos = userProgress.filter(p => p.completed === 1 || p.completed === true).length;
        const totalHoursWatched = userProgress.reduce((acc, p) => acc + (p.watch_time || 0), 0) / 3600;

        return {
            totalCourses,
            completedLectures: completedVideos,
            hoursWatched: Math.round(totalHoursWatched * 10) / 10
        };
    }, [enrolledPlaylists, userProgress]);

    const slugify = (text: string) => {
        if (!text) return 'course';
        return text.toLowerCase().replace(/[^\w ]+/g, '').replace(/ +/g, '-');
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-12 space-y-10">
                <Skeleton className="h-48 rounded-[2.5rem] w-full" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-32 rounded-3xl" />
                    <Skeleton className="h-32 rounded-3xl" />
                    <Skeleton className="h-32 rounded-3xl" />
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-10 w-48" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Skeleton className="h-40 rounded-3xl" />
                        <Skeleton className="h-40 rounded-3xl" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="max-w-7xl mx-auto px-4 py-10 space-y-10 min-h-screen bg-slate-950 text-white"
        >
            {/* Header Hero */}
            <motion.div 
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="relative rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 border border-slate-800 p-8 sm:p-12 overflow-hidden shadow-2xl"
            >
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-[80px] -translate-y-1/3 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary/10 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/3" />
                
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-4 text-center md:text-left">
                        <div className="flex items-center justify-center md:justify-start gap-2">
                            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-black tracking-widest px-3 py-0.5 text-[10px] uppercase">MY DASHBOARD</Badge>
                        </div>
                        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">Welcome Back, <span className="text-emerald-400">{profile?.full_name || 'Student'}</span></h1>
                        <p className="text-slate-400 font-medium max-w-xl text-sm sm:text-base">
                            Track your learning progress, manage enrolled courses, and access your study items everything in one layout coordinate seamlessly.
                        </p>
                    </div>

                    <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                            <Calendar size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Joined Date</p>
                            <p className="text-sm font-black text-white">{new Date(profile?.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Quick Stats Grid */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"
            >
                {/* Enrolled Courses */}
                <motion.div whileHover={{ scale: 1.04, y: -4 }} className="group">
                    <Card className="rounded-[1.8rem] border border-primary/20 bg-slate-900/60 backdrop-blur-xl overflow-hidden hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 h-full">
                        <CardContent className="p-5 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-lg shadow-primary/10">
                                <BookOpen size={22} />
                            </div>
                            <div>
                                <p className="text-3xl font-black text-white">{stats.totalCourses}</p>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Enrolled</h3>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Completed Lectures */}
                <motion.div whileHover={{ scale: 1.04, y: -4 }} className="group">
                    <Card className="rounded-[1.8rem] border border-emerald-500/20 bg-slate-900/60 backdrop-blur-xl overflow-hidden hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 h-full">
                        <CardContent className="p-5 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/10">
                                <CheckCircle2 size={22} />
                            </div>
                            <div>
                                <p className="text-3xl font-black text-white">{stats.completedLectures}</p>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Completed</h3>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Hours Watched */}
                <motion.div whileHover={{ scale: 1.04, y: -4 }} className="group">
                    <Card className="rounded-[1.8rem] border border-amber-500/20 bg-slate-900/60 backdrop-blur-xl overflow-hidden hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 h-full">
                        <CardContent className="p-5 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform shadow-lg shadow-amber-500/10">
                                <Clock size={22} />
                            </div>
                            <div>
                                <p className="text-3xl font-black text-white">{stats.hoursWatched}h</p>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Watch Time</h3>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Certificates */}
                <motion.div whileHover={{ scale: 1.04, y: -4 }} className="group">
                    <Card className="rounded-[1.8rem] border border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl overflow-hidden hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300 h-full">
                        <CardContent className="p-5 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/10">
                                <Award size={22} />
                            </div>
                            <div>
                                <p className="text-3xl font-black text-white">{dashboardSummary?.certificates_earned ?? 0}</p>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Certificates</h3>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Internships */}
                <motion.div whileHover={{ scale: 1.04, y: -4 }} className="group">
                    <Card className="rounded-[1.8rem] border border-purple-500/20 bg-slate-900/60 backdrop-blur-xl overflow-hidden hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 h-full">
                        <CardContent className="p-5 space-y-3">
                            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform shadow-lg shadow-purple-500/10">
                                <Calendar size={22} />
                            </div>
                            <div>
                                <p className="text-3xl font-black text-white">{dashboardSummary?.active_internships ?? 0}</p>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Internships</h3>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </motion.div>

            {/* Main Content Areas */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="space-y-6"
            >
                {/* MY PROGRAMS SECTION */}
                {subjectEnrollments.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-2xl font-black tracking-tight text-white">My Programs & Semesters</h2>
                        <div className="flex flex-col gap-6">
                            {subjectEnrollments.map(enrollment => {
                                const subject = subjects.find(s => s.id === enrollment.subject_id || s.id === enrollment.id);
                                if (!subject) return null;
                                const innerPlaylists = playlists.filter(p => p.subject_id === subject.id);

                                return (
                                    <div 
                                        key={subject.id} 
                                        onClick={() => navigate.push(`/courses/${slugify(subject.name)}-${subject.id}`)}
                                        className="group bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-5 border border-white/5 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col sm:flex-row gap-5 cursor-pointer item-start"
                                    >
                                        <div className="w-full sm:w-64 h-36 rounded-2xl overflow-hidden shrink-0 border border-slate-100 flex items-center justify-center relative shadow-inner bg-[var(--subject-bg)]" style={{ '--subject-bg': `${subject.color}10` } as React.CSSProperties}>
                                            {subject.image_url ? (
                                                <img src={subject.image_url} alt={subject.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                            ) : (
                                                <span className="text-4xl">📂</span>
                                            )}
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between py-1 min-w-0 h-36">
                                            <div className="space-y-1">
                                                <h3 className="font-extrabold text-white leading-tight group-hover:text-primary transition-colors text-lg line-clamp-2">
                                                    {subject.name.replace(/&amp;/g, '&')}
                                                </h3>
                                                <p className="text-xs text-slate-400 font-medium">{innerPlaylists.length} Courses inside Program</p>
                                            </div>

                                            <div className="flex items-center gap-2 pt-4">
                                                <Button 
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-9 px-4 rounded-xl font-bold bg-slate-800/60 text-slate-200 border-white/10 hover:bg-slate-700/60 shadow-sm flex-1 sm:flex-none justify-center gap-1.5"
                                                    onClick={(e) => { e.stopPropagation(); navigate.push(`/courses/${slugify(subject.name)}-${subject.id}`); }}
                                                >
                                                    View Inside <ArrowRight size={14} />
                                                </Button>
                                                <Button 
                                                    size="sm"
                                                    variant="ghost"
                                                    disabled={unenrollingId === subject.id}
                                                    className="h-9 w-9 p-0 rounded-xl text-red-400 hover:text-red-500 hover:bg-red-500/10"
                                                    onClick={(e) => handleUnenrollSubject(subject.id, e)}
                                                    title="Unenroll from program"
                                                >
                                                    {unenrollingId === subject.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                <h2 className="text-2xl font-black tracking-tight text-white">Enrolled Courses</h2>
                
                {enrolledPlaylists.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {enrolledPlaylists.map(playlist => {
                            const playlistProgress = userProgress.filter(p => p.playlist_id === playlist.id);
                            const completedVideos = playlistProgress.filter(p => p.completed === 1 || p.completed === true).length;
                            const totalVideos = playlist.video_count || 1;
                            const progressPercentage = (completedVideos / totalVideos) * 100;

                            return (
                                <div 
                                    key={playlist.id} 
                                    onClick={() => navigate.push(`/playlist/${slugify(playlist.title)}-${playlist.id}`)}
                                    className="group bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] p-5 border border-white/5 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col sm:flex-row gap-5 cursor-pointer item-start"
                                >
                                    <div className="w-full sm:w-36 h-36 rounded-2xl overflow-hidden shrink-0 border border-white/5 bg-slate-800/40 flex items-center justify-center relative shadow-inner">
                                        <img
                                            src={getAssetUrl(playlist.thumbnail_url)}
                                            alt={playlist.title}
                                            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                                        />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                                        <div className="space-y-1">
                                            <h3 className="font-extrabold text-white leading-tight group-hover:text-primary transition-colors text-lg line-clamp-2">
                                                {playlist.title}
                                            </h3>
                                            <p className="text-xs text-slate-400 font-medium">HexaCore Classes Course</p>
                                        </div>

                                        <div className="space-y-2 pt-3">
                                            <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
                                                <span className="text-slate-400">Progress: {Math.round(progressPercentage)}%</span>
                                                <span className="text-slate-500">{completedVideos}/{totalVideos} Videos</span>
                                            </div>
                                            <Progress value={progressPercentage} className="h-2 bg-slate-800" />
                                        </div>

                                        <div className="flex items-center gap-2 pt-4">
                                            <Button 
                                                size="sm"
                                                variant="outline"
                                                className="h-9 px-4 rounded-xl font-bold bg-slate-800/60 text-slate-200 border-white/10 hover:bg-slate-700/60 shadow-sm flex-1 sm:flex-none justify-center gap-1.5"
                                                onClick={(e) => { e.stopPropagation(); navigate.push(`/playlist/${slugify(playlist.title)}-${playlist.id}`); }}
                                            >
                                                Resume <ArrowRight size={14} />
                                            </Button>
                                            {progressPercentage === 100 && playlist.has_certificate && (
                                                <Button
                                                    size="sm"
                                                    className="h-9 w-9 p-0 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm flex items-center justify-center"
                                                    onClick={(e) => { e.stopPropagation(); navigate.push(`/playlist/${slugify(playlist.title)}-${playlist.id}`); }}
                                                    title="Claim / View Certificate"
                                                >
                                                    <Award size={16} />
                                                </Button>
                                            )}
                                            <Button 
                                                size="sm"
                                                variant="ghost"
                                                disabled={unenrollingId === playlist.id}
                                                className="h-9 w-9 p-0 rounded-xl text-red-400 hover:text-red-500 hover:bg-red-500/10"
                                                onClick={(e) => handleUnenroll(playlist.id, e)}
                                                title="Unenroll from course"
                                            >
                                                {unenrollingId === playlist.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="py-24 flex flex-col items-center justify-center text-center space-y-4 bg-slate-900/40 rounded-[3rem] border-2 border-dashed border-white/5">
                        <div className="w-20 h-20 bg-slate-800/60 rounded-3xl shadow-xl flex items-center justify-center text-primary">
                            <BookOpen size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-white">No courses enrolled yet</h3>
                        <p className="text-slate-400 max-w-sm text-sm">
                            Browse our rich catalog to find the topics that suit your learning roadmap.
                        </p>
                        <Button 
                            className="h-11 px-6 rounded-xl font-bold shadow-md shadow-primary/10"
                            onClick={() => navigate.push('/courses')}
                        >
                            Explore Courses
                        </Button>
                    </div>
                )}
            </motion.div>

            {/* STUDENT RESOURCES SECTION */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="space-y-6 pt-6"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black tracking-tight text-white">Student Resources</h2>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Practice Area */}
                    <div 
                        onClick={() => navigate.push('/practice')}
                        className="group bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer text-center space-y-4"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mx-auto group-hover:scale-110 transition-transform">
                            <BookOpen size={28} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-lg">Mock Tests</h3>
                            <p className="text-sm text-slate-400 mt-1">Practice MCQs and test your knowledge</p>
                        </div>
                    </div>

                    {/* Interview Prep */}
                    <div 
                        onClick={() => navigate.push('/interview-prep')}
                        className="group bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer text-center space-y-4"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 mx-auto group-hover:scale-110 transition-transform">
                            <Sparkles size={28} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-lg">Interview Prep</h3>
                            <p className="text-sm text-slate-400 mt-1">Real-world interview questions & answers</p>
                        </div>
                    </div>

                    {/* Projects */}
                    <div 
                        onClick={() => navigate.push('/projects')}
                        className="group bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer text-center space-y-4"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mx-auto group-hover:scale-110 transition-transform">
                            <PlayCircle size={28} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-lg">Hands-on Projects</h3>
                            <p className="text-sm text-slate-400 mt-1">Build real-world portfolios with source code</p>
                        </div>
                    </div>

                    {/* Notes & Library */}
                    <div 
                        onClick={() => navigate.push('/articles')}
                        className="group bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer text-center space-y-4"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mx-auto group-hover:scale-110 transition-transform">
                            <BookOpen size={28} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-lg">Articles & Notes</h3>
                            <p className="text-sm text-slate-400 mt-1">Study materials and premium notes</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            <Dialog open={isOtpModalOpen} onOpenChange={setIsOtpModalOpen}>
                <DialogContent className="rounded-[2rem] bg-slate-900 border border-slate-800 text-white max-w-md p-6 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 -z-10" />
                    
                    {!otpSent ? (
                        <div className="flex flex-col items-center text-center space-y-4 pt-4">
                            <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center text-primary border border-primary/20 shadow-lg shadow-primary/5">
                                <Sparkles size={32} />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">Action Confirmation</DialogTitle>
                                <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                    You are about to unenroll from this {otpActionType === 'subject' ? 'bundle' : 'course'}. 
                                </p>
                            </div>
                            <div className="bg-slate-800/40 p-3 rounded-2xl border border-slate-800/50 w-full text-left">
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Send verification code to:</p>
                                <p className="text-xs font-bold text-white flex items-center gap-1.5 break-all">
                                    {user?.email || 'Your registered email'}
                                </p>
                            </div>
                            <div className="flex flex-col w-full gap-2 pt-2">
                                <Button 
                                    className="w-full h-11 rounded-xl bg-primary hover:bg-primary/95 text-white font-black flex items-center justify-center gap-1.5 shadow-lg shadow-primary/10 active:scale-95 transition-all"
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
                            <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center text-primary border border-primary/20 shadow-lg shadow-primary/5">
                                <Sparkles size={32} />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">Verify Your Identity</DialogTitle>
                                <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                    We've sent a 6-digit verification code to your email to confirm securely.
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
                                    className="w-full h-11 rounded-xl bg-primary hover:bg-primary/95 text-white font-black flex items-center justify-center gap-1.5 shadow-lg shadow-primary/10 active:scale-95 transition-all"
                                    onClick={handleConfirmUnenroll}
                                    disabled={!!unenrollingId && unenrollingId === otpTargetId || otp.length !== 6}
                                >
                                    {unenrollingId ? <><Loader2 className="animate-spin mr-1.5" size={16} /> Verifying...</> : "Confirm Unenroll"}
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
        </motion.div>
    );
}
