"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import {
    Users, Video, BookOpen, Award, BarChart3, ShieldCheck,
    TrendingUp, UserPlus, FileText, Briefcase, ArrowRight,
    CreditCard, Cpu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import AdminSidebar from '@/components/admin/AdminSidebar';
import type { PlatformAnalytics } from '@/types/types';
import { getSuperAdminAnalytics } from '@/services/api';

export default function SuperAdminDashboard() {
    const { profile, loading } = useAuth();
    const router = useRouter();
    const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (loading) return;

        if (profile?.role !== 'super_admin') {
            router.push('/403');
            return;
        }

        const fetchAnalytics = async () => {
            try {
                const data = await getSuperAdminAnalytics();
                setAnalytics(data);
            } catch (error) {
                console.error('Failed to fetch analytics:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnalytics();
    }, [profile, loading, router]);

    const stats = [
        { label: 'Total Users', value: analytics?.total_users ?? 0, icon: Users, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
        { label: 'Students', value: analytics?.total_students ?? 0, icon: UserPlus, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
        { label: 'Instructors', value: analytics?.total_admins ?? 0, icon: ShieldCheck, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
        { label: 'Total Videos', value: analytics?.total_videos ?? 0, icon: Video, color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
        { label: 'Total Courses', value: analytics?.total_playlists ?? 0, icon: BookOpen, color: 'bg-pink-500/10 text-pink-500 border-pink-500/20' },
        { label: 'Certificates', value: analytics?.total_certificates ?? 0, icon: Award, color: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20' },
    ];

    const quickActionGroups = [
        {
            title: 'User & HR',
            icon: Users,
            color: 'text-blue-400',
            bg: 'bg-blue-400/10',
            actions: [
                { label: 'Manage Users', path: '/admin/users', description: 'Assign roles & access' },
                { label: 'Internships', path: '/admin/internships', description: 'Post new roles' },
                { label: 'Certificates', path: '/admin/certificates', description: 'Issue credentials' },
            ]
        },
        {
            title: 'Sales & Finance',
            icon: CreditCard, // We need to import CreditCard from lucide-react, I will add it
            color: 'text-emerald-400',
            bg: 'bg-emerald-400/10',
            actions: [
                { label: 'Payments', path: '/admin/payments', description: 'Track revenue' },
                { label: 'Discounts', path: '/admin/discounts', description: 'Manage coupons' },
            ]
        },
        {
            title: 'System Ops',
            icon: Cpu, // need Cpu
            color: 'text-purple-400',
            bg: 'bg-purple-400/10',
            actions: [
                { label: 'Ops Hub', path: '/ops-admin', description: 'Central operations' },
                { label: 'Drive Sync', path: '/admin/library', description: 'Manage assets' },
                { label: 'Settings', path: '/admin/settings', description: 'Platform config' },
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row">
            <AdminSidebar />
            
            <main className="flex-1 lg:pl-72 flex flex-col min-h-screen overflow-x-hidden">
                <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-8 mt-14 lg:mt-0">
                    
                    {/* Welcome Banner */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/40 via-purple-900/20 to-slate-900 border border-indigo-500/20 p-6 sm:p-8 md:p-10">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2" />
                        
                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-4">
                                <ShieldCheck size={14} /> Owner Access
                            </div>
                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-2">
                                Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{profile?.full_name?.split(' ')[0] || 'Admin'}</span>
                            </h1>
                            <p className="text-slate-400 max-w-xl text-sm sm:text-base font-medium">
                                Here is what is happening with your platform today. Monitor analytics, manage users, and control operations from your command center.
                            </p>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
                        {stats.map((stat) => (
                            <div key={stat.label} className={`group relative overflow-hidden bg-slate-900/50 backdrop-blur-sm border rounded-3xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 ${stat.color.split(' ')[2] || 'border-slate-800'}`}>
                                <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 ${stat.color.split(' ')[0]}`} />
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`p-3 rounded-2xl ${stat.color.split(' ').slice(0, 2).join(' ')} shadow-lg shadow-black/20`}>
                                        <stat.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </div>
                                </div>
                                <p className="text-3xl sm:text-4xl font-black text-white mb-1 tracking-tight">
                                    {isLoading ? '—' : stat.value.toLocaleString()}
                                </p>
                                <p className="text-xs sm:text-sm text-slate-400 font-semibold">{stat.label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Quick Actions Categorized */}
                    <div>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                <BarChart3 className="w-5 h-5 text-primary" />
                            </div>
                            <h2 className="text-2xl font-black text-white tracking-tight">Command Center</h2>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {quickActionGroups.map((group) => (
                                <div key={group.title} className="bg-slate-900/40 border border-slate-800/60 rounded-3xl p-5 sm:p-6">
                                    <div className="flex items-center gap-3 mb-5">
                                        <div className={`p-2 rounded-xl ${group.bg} ${group.color}`}>
                                            <group.icon className="w-5 h-5" />
                                        </div>
                                        <h3 className="text-lg font-bold text-white">{group.title}</h3>
                                    </div>
                                    <div className="space-y-3">
                                        {group.actions.map((action) => (
                                            <button
                                                key={action.path}
                                                onClick={() => router.push(action.path)}
                                                className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-950/50 border border-slate-800 hover:border-slate-600 hover:bg-slate-800/50 transition-all group/btn"
                                            >
                                                <div className="text-left">
                                                    <p className="text-sm font-bold text-slate-200 group-hover/btn:text-white transition-colors">{action.label}</p>
                                                    <p className="text-[10px] text-slate-500 font-medium">{action.description}</p>
                                                </div>
                                                <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center group-hover/btn:bg-primary group-hover/btn:border-primary transition-colors">
                                                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/btn:text-white transition-colors" />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
