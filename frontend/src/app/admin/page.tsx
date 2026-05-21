"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import {
  Users, Video, FileText, MessageCircleQuestion, AlertCircle,
  LayoutDashboard, Sparkles, TrendingUp, Settings, Upload,
  ShieldCheck, BarChart3, Award, ClipboardList, BookOpen,
  Star, HardDrive, Cpu, Briefcase, ArrowRight, Tag
} from 'lucide-react';
import { getAdminStatistics } from '@/services/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AdminStatistics } from '@/types/types';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminDashboard() {
  const { profile } = useAuth();
  const navigate = useRouter();
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isSuperAdmin = profile?.role === 'super_admin';

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    setIsLoading(true);
    const data = await getAdminStatistics();
    setStats(data);
    setIsLoading(false);
  };

  // ─── Stats visible to employees (admin) ────────────
  const employeeStats = [
    { title: 'Your Videos', value: stats?.total_videos || 0, icon: Video, color: 'text-purple-400', bgColor: 'bg-purple-500/10 border border-purple-500/20' },
    { title: 'Your PDFs', value: stats?.total_pdfs || 0, icon: FileText, color: 'text-green-400', bgColor: 'bg-green-500/10 border border-green-500/20' },
    { title: 'Doubts to Answer', value: stats?.unanswered_doubts || 0, icon: AlertCircle, color: 'text-orange-400', bgColor: 'bg-orange-500/10 border border-orange-500/20' },
  ];

  // ─── Stats visible to super admin (owner) — full overview ────────────
  const ownerStats = [
    { title: 'Total Users', value: stats?.total_users || 0, icon: Users, color: 'text-blue-400', bgColor: 'bg-blue-500/10 border border-blue-500/20' },
    { title: 'Total Videos', value: stats?.total_videos || 0, icon: Video, color: 'text-purple-400', bgColor: 'bg-purple-500/10 border border-purple-500/20' },
    { title: 'Total PDFs', value: stats?.total_pdfs || 0, icon: FileText, color: 'text-green-400', bgColor: 'bg-green-500/10 border border-green-500/20' },
    { title: 'Total Doubts', value: stats?.total_doubts || 0, icon: MessageCircleQuestion, color: 'text-orange-400', bgColor: 'bg-orange-500/10 border border-orange-500/20' },
    { title: 'Unanswered', value: stats?.unanswered_doubts || 0, icon: AlertCircle, color: 'text-red-400', bgColor: 'bg-red-500/10 border border-red-500/20' },
  ];

  const statCards = isSuperAdmin ? ownerStats : employeeStats;

  // ─── Employee actions — limited to their daily work ────────────
  const employeeActions = [
    { label: 'My Courses', desc: 'Manage your uploaded playlists', path: '/admin/playlists', icon: BookOpen },
    { label: 'Upload Content', desc: 'Upload new videos & files', path: '/admin/videos', icon: Upload },
    { label: 'Manage Tests', desc: 'Create & edit mock tests', path: '/admin/tests', icon: ClipboardList },
    { label: 'Answer Doubts', desc: 'Help students with queries', path: '/admin/doubts', icon: MessageCircleQuestion },
  ];

  // ─── Owner actions — full content management ────────────
  const ownerContentActions = [
    { label: 'All Courses', desc: 'Manage all playlists & videos', path: '/admin/playlists', icon: BookOpen },
    { label: 'Upload Content', desc: 'Upload new videos & files', path: '/admin/videos', icon: Upload },
    { label: 'Manage Articles', desc: 'CMS & blog posts', path: '/admin/articles', icon: FileText },
    { label: 'Manage Tests', desc: 'Create & edit mock tests', path: '/admin/tests', icon: ClipboardList },
    { label: 'Answer Doubts', desc: 'Community support', path: '/admin/doubts', icon: MessageCircleQuestion },
    { label: 'Certificates', desc: 'Issue & manage certificates', path: '/admin/certificates', icon: Award },
  ];

  // ─── Owner-only admin actions ────────────
  const ownerAdminActions = [
    { label: 'Manage Users', desc: 'Add employees, assign roles', path: '/admin/users', icon: Users },
    { label: 'Manage Credits', desc: 'Student credit system', path: '/admin/credits', icon: Star },
    { label: 'Discount Codes', desc: 'Promo & offer codes', path: '/admin/discounts', icon: Tag },
    { label: 'Manage Drive', desc: 'Google Drive library', path: '/admin/library', icon: HardDrive },
    { label: 'AI Automation', desc: 'Automated workflows', path: '/admin/ai-automation', icon: Cpu },
    { label: 'Settings', desc: 'Platform configuration', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row">
      {/* Sidebar is handled globally in layout, so we don't include AdminSidebar here since it's already in app/admin/layout.tsx */}
      
      <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-8">
          
          {/* Welcome Banner */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-primary/10 border border-slate-800 p-6 sm:p-8 md:p-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
            
            <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 ${isSuperAdmin ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' : 'bg-primary/10 border border-primary/20 text-primary'}`}>
                  {isSuperAdmin ? <><ShieldCheck size={14} /> Content Management</> : <><Sparkles size={14} /> Instructor Panel</>}
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-2">
                  Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">{profile?.full_name?.split(' ')[0] || 'Instructor'}</span>
                </h1>
                <p className="text-slate-400 max-w-xl text-sm sm:text-base font-medium">
                  {isSuperAdmin 
                    ? "Manage all platform content, playlists, and support queries from here."
                    : "Upload your courses, manage your mock tests, and answer student doubts."}
                </p>
              </div>
              
              {isSuperAdmin && (
                <Button
                  onClick={() => navigate.push('/super-admin')}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shrink-0 shadow-lg shadow-amber-500/20"
                >
                  Super Admin Panel <ArrowRight size={16} className="ml-2" />
                </Button>
              )}
            </div>
          </div>

          {/* Statistics Grid */}
          <div className={`grid ${isSuperAdmin ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5' : 'grid-cols-1 sm:grid-cols-3'} gap-4 md:gap-5`}>
            {isLoading ? (
              statCards.map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-3xl bg-slate-900 border border-slate-800" />
              ))
            ) : (
              statCards.map((stat, index) => {
                const Icon = stat.icon;
                const colorBase = stat.color.split('-')[1]; // Extracts 'purple', 'green' etc
                return (
                  <div key={index} className={`group relative overflow-hidden bg-slate-900/50 backdrop-blur-sm border rounded-3xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 ${stat.bgColor.split(' ')[1] || 'border-slate-800'}`}>
                    <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 bg-${colorBase}-500`} />
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-2xl ${stat.bgColor.split(' ')[0]} shadow-lg shadow-black/20`}>
                        <Icon className={stat.color} size={20} />
                      </div>
                    </div>
                    <p className="text-3xl sm:text-4xl font-black text-white mb-1 tracking-tight">
                      {stat.value.toLocaleString()}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-400 font-semibold">{stat.title}</p>
                  </div>
                );
              })
            )}
          </div>

          {/* Actions Area */}
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
              <Briefcase className="text-primary w-6 h-6" />
              Your Tasks
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {(isSuperAdmin ? ownerContentActions : employeeActions).map((action) => (
                <button
                  key={action.path}
                  onClick={() => navigate.push(action.path)}
                  className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 text-left hover:border-primary/40 hover:bg-slate-800/50 transition-all group/card flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="bg-primary/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover/card:scale-110 group-hover/card:bg-primary transition-all duration-300">
                      <action.icon size={22} className="text-primary group-hover/card:text-white transition-colors" />
                    </div>
                    <h3 className="font-bold text-lg text-white mb-1">{action.label}</h3>
                    <p className="text-xs text-slate-400 font-medium mb-4">{action.desc}</p>
                  </div>
                  <div className="flex items-center text-xs font-bold text-primary group-hover/card:text-primary/80">
                    Get Started <ArrowRight size={14} className="ml-1 group-hover/card:translate-x-1 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* System Status — for both roles */}
          <div className="bg-slate-900/30 border border-slate-800/60 rounded-3xl p-6 md:p-8">
            <h3 className="text-lg font-black text-white flex items-center gap-2 mb-5">
              <TrendingUp className="text-green-400" size={20} /> Platform Health
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col p-4 rounded-2xl bg-slate-900/50 border border-slate-800">
                <span className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Your Role</span>
                <div className={`inline-flex items-center w-max px-3 py-1 rounded-lg text-xs font-black tracking-widest ${isSuperAdmin ? 'bg-amber-500/10 text-amber-400' : 'bg-primary/10 text-primary'}`}>
                  {isSuperAdmin ? '⚡ OWNER' : '📋 INSTRUCTOR'}
                </div>
              </div>
              <div className="flex flex-col p-4 rounded-2xl bg-slate-900/50 border border-slate-800">
                <span className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Server Status</span>
                <div className="inline-flex items-center w-max px-3 py-1 rounded-lg bg-green-500/10 text-green-500 text-xs font-black tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2 animate-pulse" />
                  HEALTHY
                </div>
              </div>
              <div className="flex flex-col p-4 rounded-2xl bg-slate-900/50 border border-slate-800">
                <span className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Security</span>
                <div className="inline-flex items-center w-max px-3 py-1 rounded-lg bg-slate-800 text-white text-xs font-black tracking-widest">
                  <ShieldCheck size={12} className="mr-1.5 text-slate-400" /> ACTIVE (RBAC)
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
