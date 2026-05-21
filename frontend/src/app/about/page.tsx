"use client";

import { useRouter } from "next/navigation";
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Lightbulb, Rocket, ShieldCheck } from 'lucide-react';
import { motion } from "framer-motion";
import Image from 'next/image';

const AboutPage: React.FC = () => {
    const navigate = useRouter();

    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 pb-20 font-sans antialiased overflow-hidden">
            {/* Hero Section */}
            <div className="relative pt-24 pb-16 lg:pt-32 lg:pb-24">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px] pointer-events-none"></div>
                
                <div className="container relative mx-auto px-4 max-w-7xl">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <motion.div 
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                            className="space-y-6 text-center lg:text-left"
                        >
                            <Badge className="bg-primary/20 border border-primary/30 text-primary px-4 py-1.5 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider">
                                <Star className="w-3.5 h-3.5 mr-2 inline" />
                                India's Premium EdTech Startup
                            </Badge>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                                Revolutionizing the Way You <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Learn & Build</span>
                            </h1>
                            <p className="text-lg text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                                HexaCore Classes is not just a learning platform—it's an ecosystem designed to bridge the gap between academic education and industry requirements. We provide premium courses, hands-on internships, and career-focused resources.
                            </p>
                        </motion.div>
                        
                        <motion.div 
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="relative h-[300px] sm:h-[400px] lg:h-[500px] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl shadow-primary/20"
                        >
                            <Image 
                                src="/images/about-hero.png" 
                                alt="HexaCore Classes Startup Ecosystem" 
                                fill
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Platform Stats */}
            <div className="container mx-auto px-4 max-w-6xl relative z-10 mb-24">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4"
                >
                    {[
                        { value: "50+", label: "Premium Courses" },
                        { value: "10k+", label: "Active Students" },
                        { value: "100+", label: "Hands-on Projects" },
                        { value: "24/7", label: "Doubt Resolution" }
                    ].map((stat, i) => (
                        <div key={i} className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 text-center backdrop-blur-sm">
                            <h3 className="text-3xl lg:text-4xl font-black text-white mb-1">{stat.value}</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Core Values / Mission */}
            <div className="container mx-auto px-4 max-w-6xl relative z-10 mb-24">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Our Core Pillars</h2>
                    <p className="text-slate-400 max-w-2xl mx-auto">Everything we do is centered around student success and industry readiness.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { icon: Lightbulb, title: "Innovation First", desc: "Using modern tech stacks and interactive UI to deliver a seamless, state-of-the-art learning platform.", color: "text-amber-400", bg: "bg-amber-400/10" },
                        { icon: Rocket, title: "Career Focused", desc: "Real-world projects, live doubt clearance, interview prep, and a practical curriculum designed for top tech jobs.", color: "text-primary", bg: "bg-primary/10" },
                        { icon: ShieldCheck, title: "Quality Education", desc: "No compromises on content. High-quality resources, verified instructors, and industry-standard best practices.", color: "text-emerald-400", bg: "bg-emerald-400/10" }
                    ].map((val, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                        >
                            <Card className="bg-slate-900/50 border border-slate-800 shadow-xl backdrop-blur-sm rounded-[2rem] hover:bg-slate-900/80 hover:-translate-y-1 transition-all duration-300 h-full">
                                <CardContent className="p-8">
                                    <div className={`w-14 h-14 rounded-2xl ${val.bg} flex items-center justify-center mb-6 shadow-inner border border-white/5`}>
                                        <val.icon className={`w-7 h-7 ${val.color}`} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">{val.title}</h3>
                                    <p className="text-slate-400 leading-relaxed text-sm">{val.desc}</p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* CTA */}
            <div className="container mx-auto px-4 mt-10 mb-10 text-center">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30 rounded-[3rem] p-10 md:p-16 max-w-4xl mx-auto backdrop-blur-xl"
                >
                    <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Ready to Launch Your Career?</h2>
                    <p className="text-slate-300 mb-8 max-w-lg mx-auto">Join thousands of students who are already learning, building, and getting hired with HexaCore Classes.</p>
                    <Button 
                        size="lg" 
                        className="rounded-2xl px-10 h-14 bg-white text-primary hover:bg-slate-100 text-base font-black shadow-xl shadow-primary/20 transition-all hover:scale-105" 
                        onClick={() => navigate.push('/courses')}
                    >
                        Explore Our Courses
                    </Button>
                </motion.div>
            </div>
        </div>
    );
};

export default AboutPage;
