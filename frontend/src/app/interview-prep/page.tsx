"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getInterviewQuestions } from "@/services/api";
import type { InterviewQuestion } from "@/types/types";
import { ChevronDown, Search, Lock, Code, ShieldAlert, Sparkles, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

export default function InterviewPrepPage() {
    const { user } = useAuth();
    const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTopic, setActiveTopic] = useState("All");
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const data = await getInterviewQuestions();
                setQuestions(data);
            } catch (error) {
                console.error("Failed to fetch interview questions", error);
            } finally {
                setLoading(false);
            }
        };
        fetchQuestions();
    }, []);

    const topics = ["All", ...Array.from(new Set(questions.map((q) => q.topic)))];

    const filteredQuestions = questions.filter((q) => {
        const matchesSearch = q.question.toLowerCase().includes(searchQuery.toLowerCase()) || q.topic.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTopic = activeTopic === "All" || q.topic === activeTopic;
        return matchesSearch && matchesTopic;
    });

    return (
        <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-primary/30 selection:text-primary-foreground">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-b from-indigo-950/40 via-slate-900 to-slate-950 border-b border-slate-800/80 pt-20 pb-16">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4" />

                <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-6">
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
                        <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-xs mb-4">
                            <Sparkles size={14} className="mr-2 inline" /> Ace Your Tech Interviews
                        </Badge>
                    </motion.div>
                    
                    <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
                        Top Interview Questions <br />
                        <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">Curated by Experts</span>
                    </motion.h1>

                    <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                        Practice real-world questions asked in top tech companies. Master core concepts, system design, and coding rounds.
                    </motion.p>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8 relative z-20">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative w-full md:flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                        <Input
                            placeholder="Search questions or topics..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-950/50 border-slate-800 pl-12 h-12 text-base rounded-xl focus:border-indigo-500/50 focus:ring-indigo-500/20"
                        />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 hide-scrollbar">
                        <Filter className="text-slate-500 shrink-0 mr-2" size={20} />
                        {topics.map((topic) => (
                            <Button
                                key={topic}
                                variant={activeTopic === topic ? "default" : "outline"}
                                onClick={() => setActiveTopic(topic)}
                                className={`rounded-xl whitespace-nowrap h-10 px-4 font-bold transition-all ${
                                    activeTopic === topic ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20" : "bg-transparent border-slate-700 text-slate-400 hover:text-white hover:border-slate-500"
                                }`}
                            >
                                {topic}
                            </Button>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Questions List */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-4">
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-24 bg-slate-900/50 rounded-2xl animate-pulse border border-slate-800" />
                        ))}
                    </div>
                ) : filteredQuestions.length > 0 ? (
                    <AnimatePresence>
                        {filteredQuestions.map((q, index) => {
                            const isExpanded = expandedId === q.id;
                            const isLocked = q.is_premium && !user;

                            return (
                                <motion.div
                                    key={q.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                    className="group"
                                >
                                    <div className={`rounded-2xl border transition-all duration-300 overflow-hidden ${isExpanded ? "bg-slate-900/80 border-indigo-500/30 shadow-lg shadow-indigo-500/5" : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"}`}>
                                        {/* Question Header */}
                                        <button
                                            onClick={() => setExpandedId(isExpanded ? null : q.id)}
                                            className="w-full text-left p-5 flex items-start sm:items-center justify-between gap-4 focus:outline-none"
                                        >
                                            <div className="flex items-start gap-4 flex-1">
                                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700/50">
                                                    <Code size={18} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Badge variant="outline" className="text-[10px] uppercase font-black tracking-wider border-slate-700 text-slate-400 bg-slate-950">
                                                            {q.topic}
                                                        </Badge>
                                                        <Badge variant="outline" className={`text-[10px] uppercase font-black tracking-wider ${
                                                            q.difficulty === 'Beginner' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' :
                                                            q.difficulty === 'Intermediate' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' :
                                                            'text-rose-400 border-rose-500/30 bg-rose-500/10'
                                                        }`}>
                                                            {q.difficulty}
                                                        </Badge>
                                                        {q.is_premium && (
                                                            <Badge variant="outline" className="text-[10px] uppercase font-black tracking-wider text-purple-400 border-purple-500/30 bg-purple-500/10">
                                                                <Lock size={10} className="mr-1 inline" /> Premium
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <h3 className="text-lg sm:text-xl font-bold text-slate-200 group-hover:text-white transition-colors pr-4 leading-snug">
                                                        {q.question}
                                                    </h3>
                                                </div>
                                            </div>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 bg-slate-800/50 ${isExpanded ? "rotate-180 bg-indigo-500/20 text-indigo-400" : "text-slate-500"}`}>
                                                <ChevronDown size={16} />
                                            </div>
                                        </button>

                                        {/* Answer Section */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="p-5 pt-0 pl-[4.5rem]">
                                                        {isLocked ? (
                                                            <div className="bg-slate-950/80 rounded-xl p-6 border border-slate-800 text-center space-y-4">
                                                                <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto text-purple-400">
                                                                    <Lock size={24} />
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-white mb-1">Premium Answer Locked</h4>
                                                                    <p className="text-sm text-slate-400">Sign in and enroll in a course or bundle to unlock expert answers.</p>
                                                                </div>
                                                                <Button onClick={() => window.location.href = '/login'} className="bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl px-6">
                                                                    Unlock Access
                                                                </Button>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-slate-950/50 rounded-xl p-5 border border-slate-800/80 prose prose-invert max-w-none prose-p:text-slate-300 prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-800 prose-a:text-indigo-400">
                                                                <div dangerouslySetInnerHTML={{ __html: q.answer }} />
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                ) : (
                    <div className="text-center py-20 space-y-4">
                        <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto text-slate-700">
                            <ShieldAlert size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-300">No questions found</h3>
                        <p className="text-slate-500">Try adjusting your search or filters.</p>
                        <Button variant="outline" onClick={() => {setSearchQuery(""); setActiveTopic("All");}} className="rounded-xl mt-2">
                            Clear Filters
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
