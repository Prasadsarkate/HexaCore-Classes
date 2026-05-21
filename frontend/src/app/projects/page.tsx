"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getProjects } from "@/services/api";
import type { Project } from "@/types/types";
import { ExternalLink, Github, Layers, Lock, PlayCircle, FolderCode, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import Image from "next/image";

export default function ProjectsPage() {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const data = await getProjects();
                setProjects(data);
            } catch (error) {
                console.error("Failed to fetch projects", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-primary/30 selection:text-primary-foreground">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-slate-950 border-b border-slate-800/80 pt-24 pb-20">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-rose-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4 pointer-events-none" />

                <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-6">
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
                        <Badge className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-4 py-1.5 rounded-full font-bold uppercase tracking-widest text-xs mb-4">
                            <Target size={14} className="mr-2 inline" /> Hands-on Building
                        </Badge>
                    </motion.div>
                    
                    <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="text-4xl md:text-7xl font-black tracking-tight leading-tight">
                        Industry-Grade <br />
                        <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 bg-clip-text text-transparent">Project Portfolio</span>
                    </motion.h1>

                    <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                        Learn by doing. Build real-world applications with modern tech stacks, complete with source code and live demos.
                    </motion.p>
                </div>
            </div>

            {/* Projects Grid */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-96 bg-slate-900/50 rounded-3xl animate-pulse border border-slate-800" />
                        ))}
                    </div>
                ) : projects.length > 0 ? (
                    <motion.div 
                        variants={containerVariants}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                    >
                        {projects.map((project) => {
                            const isLocked = project.is_premium && !user;
                            const techArray = project.techStack ? project.techStack.split(',').map(t => t.trim()) : [];

                            return (
                                <motion.div key={project.id} variants={itemVariants} className="group h-full">
                                    <div className="h-full bg-slate-900/40 rounded-[2rem] border border-slate-800 overflow-hidden hover:border-slate-700 transition-all duration-500 hover:shadow-2xl hover:shadow-rose-500/10 flex flex-col relative">
                                        
                                        {/* Image Header */}
                                        <div className="h-48 relative overflow-hidden bg-slate-800">
                                            {project.thumbnailUrl ? (
                                                <Image 
                                                    src={project.thumbnailUrl} 
                                                    alt={project.title} 
                                                    fill 
                                                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-80 group-hover:opacity-100"
                                                />
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                                                    <FolderCode size={48} className="text-slate-700" />
                                                </div>
                                            )}
                                            
                                            {/* Overlays */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-90" />
                                            
                                            <div className="absolute top-4 right-4 flex gap-2">
                                                {project.is_premium && (
                                                    <Badge className="bg-rose-500 text-white border-0 font-bold shadow-lg shadow-rose-500/20">
                                                        <Lock size={12} className="mr-1 inline" /> Premium
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="absolute top-4 left-4">
                                                <Badge variant="outline" className={`font-black uppercase tracking-wider text-[10px] backdrop-blur-md ${
                                                    project.difficulty === 'Beginner' ? 'text-emerald-400 border-emerald-500/50 bg-emerald-950/50' :
                                                    project.difficulty === 'Intermediate' ? 'text-amber-400 border-amber-500/50 bg-amber-950/50' :
                                                    'text-rose-400 border-rose-500/50 bg-rose-950/50'
                                                }`}>
                                                    {project.difficulty}
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="p-6 flex-1 flex flex-col">
                                            <h3 className="text-2xl font-black text-white mb-2 leading-tight group-hover:text-rose-400 transition-colors line-clamp-2">
                                                {project.title}
                                            </h3>
                                            <p className="text-sm text-slate-400 font-medium mb-6 line-clamp-3 leading-relaxed flex-1">
                                                {project.description}
                                            </p>

                                            <div className="space-y-6 mt-auto">
                                                {/* Tech Stack */}
                                                {techArray.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {techArray.map(tech => (
                                                            <span key={tech} className="px-2.5 py-1 text-[10px] font-bold text-slate-300 bg-slate-800/80 border border-slate-700 rounded-lg">
                                                                {tech}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Actions */}
                                                <div className="pt-6 border-t border-slate-800/80">
                                                    {isLocked ? (
                                                        <Button className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold h-12 rounded-xl border border-slate-700">
                                                            <Lock size={16} className="mr-2" /> Unlock Source Code
                                                        </Button>
                                                    ) : (
                                                        <div className="flex gap-3">
                                                            <Button 
                                                                variant="outline" 
                                                                className="flex-1 h-12 rounded-xl bg-transparent border-slate-700 hover:bg-slate-800 hover:border-slate-600 text-white font-bold transition-all"
                                                                onClick={() => project.sourceCodeUrl ? window.open(project.sourceCodeUrl, '_blank') : null}
                                                                disabled={!project.sourceCodeUrl}
                                                            >
                                                                <Github size={16} className="mr-2" /> Code
                                                            </Button>
                                                            <Button 
                                                                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-black shadow-lg shadow-rose-500/20 transition-all border-0"
                                                                onClick={() => project.liveDemoUrl ? window.open(project.liveDemoUrl, '_blank') : null}
                                                                disabled={!project.liveDemoUrl}
                                                            >
                                                                <PlayCircle size={16} className="mr-2" /> Live Demo
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                ) : (
                    <div className="text-center py-32 space-y-4">
                        <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto text-slate-700">
                            <Layers size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-300">No projects available yet</h3>
                        <p className="text-slate-500">Admins are currently building the portfolio.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
