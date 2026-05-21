"use client";

import { Users, GraduationCap, HeadphonesIcon, Rocket } from 'lucide-react';

interface StatsProps {
  platformStats: {
    total_users: number;
    total_courses: number;
  } | null;
}

export default function StatsSection({ platformStats }: StatsProps) {
  const stats = [
    {
      icon: Users,
      value: platformStats?.total_users
        ? platformStats.total_users > 1000
          ? `${(platformStats.total_users / 1000).toFixed(1)}k+`
          : `${platformStats.total_users}+`
        : '0+',
      label: 'Happy Students',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
      glow: 'group-hover:shadow-blue-500/10',
    },
    {
      icon: GraduationCap,
      value: platformStats?.total_courses ? `${platformStats.total_courses}+` : '0+',
      label: 'Total Courses',
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      border: 'border-violet-100',
      glow: 'group-hover:shadow-violet-500/10',
    },
    {
      icon: HeadphonesIcon,
      value: '24/7',
      label: 'Doubt Resolution',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      glow: 'group-hover:shadow-emerald-500/10',
    },
    {
      icon: Rocket,
      value: '100+',
      label: 'Real Projects',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      glow: 'group-hover:shadow-amber-500/10',
    },
  ];

  return (
    <section className="py-6 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="relative rounded-3xl bg-gradient-to-r from-muted/30 via-background to-muted/30 border border-border/50 p-1.5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className={`group relative text-center space-y-2 rounded-2xl py-5 px-3 bg-card hover:shadow-xl ${stat.glow} hover:-translate-y-0.5 transition-all duration-300 overflow-hidden cursor-default`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-muted/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className={`mx-auto w-10 h-10 ${stat.bg} ${stat.border} border rounded-xl flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className={`text-2xl sm:text-3xl font-extrabold ${stat.color} relative z-10 group-hover:scale-105 transition-transform duration-300`}>
                  {stat.value}
                </p>
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-muted-foreground relative z-10">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
