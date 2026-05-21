"use client";
import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import React from 'react';
import AdminSidebar from './AdminSidebar';
import { useAuth } from '@/contexts/AuthContext';
interface AdminLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
    const { profile, loading } = useAuth();

    if (loading) return null;

    // Protect all admin routes — allow admin AND super_admin
    if (!profile || (profile.role !== 'admin' && profile.role !== 'super_admin')) {
        return <Link href="/" replace />;
    }

    const isSuperAdmin = profile.role === 'super_admin';


    return (
        <div className="min-h-screen bg-slate-950 text-slate-300">
            {/* Sidebar */}
            <AdminSidebar />

            {/* Main Content Area */}
            <div className="lg:ml-72 flex flex-col min-h-screen">
                {/* Header */}
                <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
                    <div className="px-8 py-6 flex items-center justify-between">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-black tracking-tight text-white">{title}</h1>
                            {subtitle && <p className="text-sm text-slate-400 font-medium">{subtitle}</p>}
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-black text-white">{profile.full_name || profile.username}</p>
                                <p className={`text-[10px] font-black uppercase tracking-widest italic ${isSuperAdmin ? 'text-amber-400' : 'text-primary'}`}>
                                    {isSuperAdmin ? '⚡ Owner' : '📋 Instructor'}
                                </p>
                            </div>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-slate-300 shadow-inner ${isSuperAdmin ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-slate-900 border border-slate-800'}`}>
                                {(profile.username || 'A').slice(0, 1).toUpperCase()}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="p-8">
                    <div className="max-w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
