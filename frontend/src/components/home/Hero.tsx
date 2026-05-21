"use client";

import { motion } from 'framer-motion';
import { ChevronRight, Briefcase, GraduationCap, Users, FolderGit2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Image from 'next/image';
import { getAssetUrl } from '@/services/api';
import Link from 'next/link';

interface HeroProps {
  platformStats: any;
  onGetStarted: () => void;
}

export default function Hero({ platformStats, onGetStarted }: HeroProps) {
  const stats = [
    { label: 'Students', value: platformStats?.total_users || 0, icon: Users, color: 'from-blue-500 to-indigo-600' },
    { label: 'Courses', value: platformStats?.total_courses || 0, icon: GraduationCap, color: 'from-violet-500 to-purple-600' },
    { label: 'Internships', value: '10+', icon: Briefcase, color: 'from-amber-500 to-orange-600' },
    { label: 'Projects', value: '100+', icon: FolderGit2, color: 'from-emerald-500 to-teal-600' },
  ];

  const formatStat = (val: number | string) => {
    if (typeof val === 'string') return val;
    if (val > 1000) return `${(val / 1000).toFixed(1)}k+`;
    return `${val}+`;
  };

  return (
    <section className="relative pt-6 pb-4 lg:pt-12 lg:pb-8 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-30%] left-[-10%] w-[500px] h-[500px] bg-accent/8 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] animate-float" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        {/* Left — Copy */}
        <div className="space-y-6 lg:space-y-8 text-center lg:text-left">
          {/* Top badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider"
          >
            <Sparkles size={14} className="text-accent" />
            <span>India's Growing EdTech Platform</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight leading-[1.08]"
          >
            <span className="text-foreground">Learn. Build.</span>
            <br />
            <span className="gradient-text">Get Hired.</span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            Premium courses, internships, project support & doubt resolution —
            everything you need to launch your tech career, all in one place.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-1"
          >
            <Button
              size="lg"
              className="w-full sm:w-auto h-14 px-8 rounded-2xl text-base font-bold bg-gradient-to-r from-primary to-accent shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] transition-all"
              onClick={onGetStarted}
            >
              Explore Courses
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
            <Link href="/courses?type=internship">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-14 px-8 rounded-2xl text-base font-bold border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all"
              >
                <Briefcase className="mr-2 h-5 w-5" />
                View Internships
              </Button>
            </Link>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex items-center justify-center lg:justify-start gap-4 pt-2"
          >
            <div className="flex -space-x-2.5">
              {platformStats?.avatars && platformStats.avatars.length > 0 ? (
                platformStats.avatars.slice(0, 5).map((avatar: any, i: number) => (
                  <Avatar
                    key={i}
                    className="border-[3px] border-background w-9 h-9 shadow-md ring-0"
                  >
                    {avatar.url ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={getAssetUrl(avatar.url, 'thumb') || ''}
                          alt={avatar.name}
                          fill
                          className="object-cover"
                          sizes="36px"
                        />
                      </div>
                    ) : (
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary text-[10px] font-bold">
                        {avatar.name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    )}
                  </Avatar>
                ))
              ) : null}
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/15 to-accent/15 border-[3px] border-background flex items-center justify-center text-[9px] font-extrabold text-primary shadow-md">
                +{formatStat(platformStats?.total_users || 0)}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              <span className="font-bold text-foreground">{formatStat(platformStats?.total_users || 0)}</span> students already learning
            </div>
          </motion.div>
        </div>

        {/* Right — Floating Stats Cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative hidden lg:flex items-center justify-center min-h-[440px]"
        >
          {/* Background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] bg-gradient-to-tr from-primary/15 to-accent/15 rounded-full blur-[80px] -z-10" />

          {/* Central orb */}
          <div className="relative w-[280px] h-[280px] rounded-full bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-primary/10 flex items-center justify-center">
            <div className="w-[200px] h-[200px] rounded-full bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/5 flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl font-black gradient-text">{formatStat(platformStats?.total_users || 0)}</div>
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Active Learners</div>
              </div>
            </div>
          </div>

          {/* Floating stat cards */}
          {stats.map((stat, i) => {
            const positions = [
              'top-4 left-0',
              'top-4 right-0',
              'bottom-4 left-4',
              'bottom-4 right-4',
            ];
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                className={`absolute ${positions[i]} animate-float`}
                style={{ animationDelay: `${i * 0.5}s` }}
              >
                <div className="glass-card rounded-2xl px-5 py-4 flex items-center gap-3 shadow-xl shadow-black/5 hover:scale-105 transition-transform cursor-default">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                    <stat.icon className="text-white w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xl font-extrabold text-foreground leading-none">{formatStat(stat.value)}</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Mobile Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="lg:hidden mt-8 grid grid-cols-2 gap-3"
      >
        {stats.map((stat, i) => (
          <div key={stat.label} className="glass-card rounded-2xl p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-md shrink-0`}>
              <stat.icon className="text-white w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-foreground leading-none">{formatStat(stat.value)}</p>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
