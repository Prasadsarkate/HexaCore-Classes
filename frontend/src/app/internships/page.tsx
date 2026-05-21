"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    Briefcase, CalendarDays, Users, Award, FileText, Clock, ArrowRight,
    ArrowLeft, Sparkles, BookOpen, Shield, CheckCircle2, Star, Zap, Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

import { useState, useEffect } from 'react';
import { getPublicInternships, Internship } from '@/services/api';

const benefits = [
    { icon: Target, title: 'Real Projects', desc: 'Work on industry-grade projects, not toy examples' },
    { icon: Award, title: 'Certificate', desc: 'Earn a verifiable completion certificate' },
    { icon: FileText, title: 'Offer Letter', desc: 'Receive a professional internship offer letter' },
    { icon: Shield, title: 'Course Discount', desc: 'HexaCore course students get up to 30% off' },
];

export default function InternshipsPage() {
    const [internships, setInternships] = useState<Internship[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInternships = async () => {
            try {
                const data = await getPublicInternships();
                setInternships(data.filter(i => i.is_active));
            } catch (error) {
                console.error("Failed to load internships", error);
            } finally {
                setLoading(false);
            }
        };
        fetchInternships();
    }, []);

    const getGradient = (index: number) => {
        const gradients = [
            'from-blue-500 to-indigo-600',
            'from-emerald-500 to-teal-600',
            'from-violet-500 to-purple-600',
            'from-orange-500 to-red-600',
            'from-cyan-500 to-blue-600',
            'from-rose-500 to-pink-600'
        ];
        return gradients[index % gradients.length];
    };

    const getBorderColorClass = (index: number) => {
        const colors = [
            'hover:border-blue-500/30 hover:shadow-blue-500/5',
            'hover:border-emerald-500/30 hover:shadow-emerald-500/5',
            'hover:border-violet-500/30 hover:shadow-violet-500/5',
            'hover:border-orange-500/30 hover:shadow-orange-500/5',
            'hover:border-cyan-500/30 hover:shadow-cyan-500/5',
            'hover:border-rose-500/30 hover:shadow-rose-500/5'
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            {/* Premium Hero */}
            <div className="relative overflow-hidden bg-slate-950 min-h-[500px] flex items-center justify-center border-b border-white/5">
                {/* Background Effects */}
                <div className="absolute inset-0 w-full h-full bg-[url('/grid.svg')] bg-center opacity-10" />
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-amber-500/15 rounded-full blur-[150px] -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-rose-500/10 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/4 pointer-events-none" />
                <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-[100px] animate-float pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
                    <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white mb-8 transition-all backdrop-blur-sm">
                        <ArrowLeft size={16} /> Back to Home
                    </Link>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl space-y-6">
                            <div className="flex flex-wrap gap-3">
                                <Badge className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black uppercase tracking-wider px-5 py-2 rounded-full border-0 shadow-lg shadow-amber-500/20">
                                    <Briefcase size={14} className="mr-2 inline" /> Premium Internships
                                </Badge>
                                <Badge className="bg-emerald-500/10 text-emerald-400 font-bold px-4 py-2 rounded-full border border-emerald-500/20 backdrop-blur-sm">
                                    <Sparkles size={14} className="mr-2 inline" /> Applications Open
                                </Badge>
                            </div>

                            <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.05] text-white">
                                Build <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400">Experience</span><br/>
                                Get Hired.
                            </h1>

                            <p className="text-lg sm:text-xl text-slate-400 font-medium leading-relaxed max-w-xl">
                                Skip the tutorials. Build real-world industry projects, get mentored by experts, and earn a verified completion certificate.
                            </p>

                            <div className="flex flex-wrap gap-8 pt-4">
                                <div className="space-y-1">
                                    <h4 className="text-2xl font-black text-white flex items-center gap-2">
                                        <Briefcase className="text-amber-500" size={24} /> {internships.filter(i => i.status === 'OPEN').length}
                                    </h4>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Open Programs</p>
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-2xl font-black text-white flex items-center gap-2">
                                        <Users className="text-blue-500" size={24} /> 500+
                                    </h4>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Students Hired</p>
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-2xl font-black text-white flex items-center gap-2">
                                        <Star className="text-yellow-500" size={24} /> 4.9/5
                                    </h4>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Average Rating</p>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }} 
                            animate={{ opacity: 1, scale: 1 }} 
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="hidden lg:flex justify-end relative"
                        >
                            <div className="w-[450px] h-[450px] rounded-full border border-white/5 bg-gradient-to-tr from-amber-500/5 to-rose-500/5 flex items-center justify-center relative">
                                <div className="w-[300px] h-[300px] rounded-full border border-white/10 bg-gradient-to-tr from-amber-500/10 to-rose-500/10 flex items-center justify-center shadow-[0_0_100px_-20px_rgba(245,158,11,0.3)]">
                                    <div className="text-center space-y-2">
                                        <Award size={80} className="text-amber-400 mx-auto drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]" />
                                        <div className="text-2xl font-black text-white">Verified Certificate</div>
                                    </div>
                                </div>
                                
                                {/* Floating Badges */}
                                <motion.div animate={{ y: [0, -15, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} className="absolute top-10 left-10 glass-card p-4 rounded-2xl flex items-center gap-3">
                                    <FileText className="text-rose-400" />
                                    <div>
                                        <div className="text-sm font-bold text-white">Offer Letter</div>
                                        <div className="text-[10px] text-slate-400 uppercase tracking-widest">Included</div>
                                    </div>
                                </motion.div>
                                <motion.div animate={{ y: [0, 15, 0] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }} className="absolute bottom-10 right-10 glass-card p-4 rounded-2xl flex items-center gap-3">
                                    <Target className="text-blue-400" />
                                    <div>
                                        <div className="text-sm font-bold text-white">Real Projects</div>
                                        <div className="text-[10px] text-slate-400 uppercase tracking-widest">Industry Grade</div>
                                    </div>
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Course Discount Banner */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-rose-500/10 border border-amber-500/15 p-5 flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shrink-0">
                        <Award className="text-white w-6 h-6" />
                    </div>
                    <div className="text-center sm:text-left">
                        <p className="font-bold text-white">🎉 Course Discount Available!</p>
                        <p className="text-sm text-slate-400">Enrolled in a HexaCore course? Get up to <span className="font-bold text-amber-400">30% off</span> on related internship programs.</p>
                    </div>
                    <Link href="/courses" className="ml-auto shrink-0">
                        <Button size="sm" className="rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-black shadow-lg">
                            Browse Courses <ArrowRight size={14} className="ml-1" />
                        </Button>
                    </Link>
                </motion.div>
            </div>

            {/* Benefits Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16 space-y-12 relative z-10">
                <div className="text-center space-y-4">
                    <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Why Join Our Internship?</h2>
                    <p className="text-slate-400 text-base font-medium max-w-2xl mx-auto">Every program is designed to give you the exact skills employers are looking for right now.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {benefits.map((b, i) => (
                        <motion.div key={b.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                            className="glass-card p-8 rounded-[2rem] text-center space-y-4 hover:-translate-y-2 transition-all duration-300 border border-white/5 hover:border-amber-500/30 group">
                            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform shadow-inner">
                                <b.icon size={28} className="text-amber-400 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">{b.title}</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">{b.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Internship Cards */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-32 space-y-10 relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                            <Briefcase size={26} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-extrabold tracking-tight text-white">Available Programs</h2>
                            <p className="text-sm text-slate-400 font-medium">Select a track and start building.</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {internships.map((internship, i) => (
                        <motion.div key={internship.id}
                            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                            className="h-full"
                        >
                            <Card className={`group flex flex-col h-full relative overflow-hidden border border-white/5 rounded-[2.5rem] hover:shadow-2xl transition-all duration-500 bg-slate-900/40 backdrop-blur-md hover:-translate-y-2 ${internship.status === 'OPEN' ? 'hover:border-amber-500/30' : 'hover:border-white/10'}`}>
                                
                                {/* Header / Thumbnail area */}
                                <div className="h-40 bg-slate-800/50 relative overflow-hidden flex items-center justify-center p-6 border-b border-white/5">
                                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/40 via-transparent to-transparent group-hover:opacity-40 transition-opacity"></div>
                                    <div className="absolute top-4 right-4 z-10">
                                        <Badge className={`font-bold text-[10px] uppercase tracking-widest px-3 py-1 shadow-md ${internship.status === 'OPEN' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                                            {internship.status === 'OPEN' ? '● Accepting Apps' : '◷ Full / Closed'}
                                        </Badge>
                                    </div>
                                    <h3 className="text-2xl font-black text-white text-center z-10 relative drop-shadow-md group-hover:scale-105 transition-transform">{internship.title}</h3>
                                </div>

                                <div className="p-8 flex-1 flex flex-col space-y-6">
                                    {/* Stats Strip */}
                                    <div className="flex items-center justify-between py-3 border-y border-white/5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Duration</span>
                                            <span className="text-sm font-bold text-white flex items-center gap-1.5"><Clock size={14} className="text-amber-400" /> {internship.duration_weeks} Weeks</span>
                                        </div>
                                        <div className="w-px h-8 bg-white/5"></div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Fee</span>
                                            <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5"><Shield size={14} /> ₹{internship.price}</span>
                                        </div>
                                    </div>

                                    <p className="text-sm text-slate-400 leading-relaxed flex-1 line-clamp-3">{internship.description}</p>

                                    {/* Skills */}
                                    <div className="space-y-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">Skills Covered:</span>
                                        <div className="flex flex-wrap gap-2">
                                            {internship.skills?.split(',').slice(0, 4).map(skill => skill.trim()).filter(Boolean).map(skill => (
                                                <span key={skill} className="px-3 py-1.5 rounded-xl bg-slate-800/80 text-[11px] font-bold text-slate-300 border border-slate-700/50 shadow-sm">
                                                    {skill}
                                                </span>
                                            ))}
                                            {(internship.skills?.split(',').length || 0) > 4 && (
                                                <span className="px-3 py-1.5 rounded-xl bg-slate-800/40 text-[11px] font-bold text-slate-400 border border-slate-700/30">
                                                    +{internship.skills!.split(',').length - 4} more
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Progress/Slots */}
                                    {internship.status === 'OPEN' && (
                                        <div className="space-y-2 bg-slate-950/50 p-4 rounded-2xl border border-white/5">
                                            <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-slate-400">
                                                <span>Slots Filling Fast</span>
                                                <span className="text-amber-400">{internship.current_participants}/{internship.max_participants}</span>
                                            </div>
                                            <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    whileInView={{ width: `${(internship.current_participants / internship.max_participants) * 100}%` }}
                                                    viewport={{ once: true }}
                                                    transition={{ duration: 1, delay: 0.2 }}
                                                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" 
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Action */}
                                    <Button 
                                        disabled={internship.status !== 'OPEN'}
                                        className={`w-full h-14 rounded-2xl font-black text-base transition-all ${
                                            internship.status === 'OPEN' 
                                                ? 'bg-white text-slate-900 hover:bg-amber-400 shadow-xl shadow-amber-500/10 hover:shadow-amber-500/25 hover:scale-[1.02]' 
                                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                        }`}
                                    >
                                        {internship.status === 'OPEN' ? 'Apply Now' : 'Closed'}
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* CTA Section */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-950 border-t border-slate-800 py-16">
                <div className="max-w-3xl mx-auto text-center px-4 space-y-6">
                    <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
                            Ready to Start Your <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Journey?</span>
                        </h2>
                        <p className="text-slate-400 mt-3 font-medium max-w-lg mx-auto">
                            Take the first step towards building a successful tech career. Enroll in a course to unlock exclusive internship discounts.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3 mt-6">
                            <Link href="/courses">
                                <Button className="h-12 px-6 rounded-2xl font-black bg-gradient-to-r from-primary to-blue-600 shadow-lg shadow-primary/20 hover:shadow-primary/40">
                                    <BookOpen size={16} className="mr-2" /> Browse Courses
                                </Button>
                            </Link>
                            <Link href="/login">
                                <Button variant="outline" className="h-12 px-6 rounded-2xl font-bold border-slate-700 hover:bg-slate-800 text-white">
                                    Create Account <ArrowRight size={14} className="ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
