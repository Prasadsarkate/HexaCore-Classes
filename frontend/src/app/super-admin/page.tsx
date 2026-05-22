"use client";
import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import {
    Users, Video, BookOpen, Award, BarChart3, ShieldCheck,
    TrendingUp, UserPlus, FileText, Briefcase, ArrowRight,
    CreditCard, Cpu, Lock, Unlock, Tag, DollarSign,
    CheckCircle, XCircle, Clock, Search, Plus, Trash2,
    ToggleLeft, ToggleRight, Eye, Filter, IndianRupee,
    Ticket, Percent, Hash, Calendar, AlertTriangle, Copy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import AdminSidebar from '@/components/admin/AdminSidebar';
import type { PlatformAnalytics } from '@/types/types';
import {
    getSuperAdminAnalytics,
    getSuperAdminCourses, lockCourse, unlockCourse,
    getSuperAdminPayments, approvePayment, rejectPayment, getPaymentAnalytics,
    getSuperAdminCoupons, createCoupon, deleteCoupon, toggleCoupon,
} from '@/services/api';

type TabType = 'dashboard' | 'courses' | 'payments' | 'coupons';

export default function SuperAdminDashboard() {
    const { profile, loading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>('dashboard');
    const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Course state
    const [courses, setCourses] = useState<any[]>([]);
    const [courseSearch, setCourseSearch] = useState('');
    const [courseFilter, setCourseFilter] = useState<'all' | 'locked' | 'unlocked'>('all');

    // Payment state
    const [payments, setPayments] = useState<any[]>([]);
    const [paymentFilter, setPaymentFilter] = useState<'all' | 'PENDING' | 'VERIFIED' | 'REJECTED'>('all');
    const [paymentAnalytics, setPaymentAnalytics] = useState<any>(null);
    const [rejectReason, setRejectReason] = useState('');
    const [rejectingId, setRejectingId] = useState<string | null>(null);

    // Coupon state
    const [coupons, setCoupons] = useState<any[]>([]);
    const [showCouponForm, setShowCouponForm] = useState(false);
    const [couponForm, setCouponForm] = useState({
        code: '', discount_type: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
        discount_value: 0, max_uses: 0, description: '',
        applicable_course_id: '' as string,
    });

    useEffect(() => {
        if (loading) return;
        if (profile?.role !== 'super_admin') { router.push('/403'); return; }
        fetchAnalytics();
    }, [profile, loading, router]);

    useEffect(() => {
        if (profile?.role !== 'super_admin') return;
        if (activeTab === 'courses') fetchCourses();
        if (activeTab === 'payments') { fetchPayments(); fetchPaymentAnalytics(); }
        if (activeTab === 'coupons') fetchCoupons();
    }, [activeTab, profile]);

    const fetchAnalytics = async () => {
        try { const data = await getSuperAdminAnalytics(); setAnalytics(data); }
        catch (e) { console.error(e); }
        finally { setIsLoading(false); }
    };
    const fetchCourses = async () => {
        try { setCourses(await getSuperAdminCourses()); } catch (e) { console.error(e); }
    };
    const fetchPayments = async () => {
        try {
            const data = paymentFilter === 'all' ? await getSuperAdminPayments() : await getSuperAdminPayments(paymentFilter);
            setPayments(data);
        } catch (e) { console.error(e); }
    };
    const fetchPaymentAnalytics = async () => {
        try { setPaymentAnalytics(await getPaymentAnalytics()); } catch (e) { console.error(e); }
    };
    const fetchCoupons = async () => {
        try { setCoupons(await getSuperAdminCoupons()); } catch (e) { console.error(e); }
    };

    useEffect(() => { if (activeTab === 'payments') fetchPayments(); }, [paymentFilter]);

    const handleLockToggle = async (courseId: string, isLocked: boolean) => {
        try {
            if (isLocked) await unlockCourse(courseId);
            else await lockCourse(courseId, profile?.id || '');
            fetchCourses();
        } catch (e) { console.error(e); }
    };

    const handleApprovePayment = async (paymentId: string) => {
        try { await approvePayment(paymentId, profile?.id || ''); fetchPayments(); fetchPaymentAnalytics(); }
        catch (e) { console.error(e); }
    };

    const handleRejectPayment = async (paymentId: string) => {
        try {
            await rejectPayment(paymentId, profile?.id || '', rejectReason);
            setRejectingId(null); setRejectReason('');
            fetchPayments(); fetchPaymentAnalytics();
        } catch (e) { console.error(e); }
    };

    const handleCreateCoupon = async () => {
        try {
            await createCoupon({
                ...couponForm,
                applicable_course_id: couponForm.applicable_course_id || null,
            });
            setShowCouponForm(false);
            setCouponForm({ code: '', discount_type: 'PERCENTAGE', discount_value: 0, max_uses: 0, description: '', applicable_course_id: '' });
            fetchCoupons();
        } catch (e) { console.error(e); }
    };

    const handleDeleteCoupon = async (id: string) => {
        if (!confirm('Delete this coupon?')) return;
        try { await deleteCoupon(id); fetchCoupons(); } catch (e) { console.error(e); }
    };

    const handleToggleCoupon = async (id: string) => {
        try { await toggleCoupon(id); fetchCoupons(); } catch (e) { console.error(e); }
    };

    const filteredCourses = useMemo(() => {
        let result = courses;
        if (courseSearch) result = result.filter(c => c.title?.toLowerCase().includes(courseSearch.toLowerCase()));
        if (courseFilter === 'locked') result = result.filter(c => c.is_locked);
        if (courseFilter === 'unlocked') result = result.filter(c => !c.is_locked);
        return result;
    }, [courses, courseSearch, courseFilter]);

    const stats = [
        { label: 'Total Users', value: analytics?.total_users ?? 0, icon: Users, color: 'from-blue-600 to-blue-400', border: 'border-blue-500/30' },
        { label: 'Students', value: analytics?.total_students ?? 0, icon: UserPlus, color: 'from-emerald-600 to-emerald-400', border: 'border-emerald-500/30' },
        { label: 'Instructors', value: analytics?.total_admins ?? 0, icon: ShieldCheck, color: 'from-amber-600 to-amber-400', border: 'border-amber-500/30' },
        { label: 'Total Videos', value: analytics?.total_videos ?? 0, icon: Video, color: 'from-purple-600 to-purple-400', border: 'border-purple-500/30' },
        { label: 'Total Courses', value: analytics?.total_playlists ?? 0, icon: BookOpen, color: 'from-pink-600 to-pink-400', border: 'border-pink-500/30' },
        { label: 'Certificates', value: analytics?.total_certificates ?? 0, icon: Award, color: 'from-cyan-600 to-cyan-400', border: 'border-cyan-500/30' },
    ];

    const tabs: { key: TabType; label: string; icon: any }[] = [
        { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
        { key: 'courses', label: 'Course Lock', icon: Lock },
        { key: 'payments', label: 'Payments', icon: IndianRupee },
        { key: 'coupons', label: 'Coupons', icon: Ticket },
    ];

    const quickActionGroups = [
        { title: 'User & HR', icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10', actions: [
            { label: 'Manage Users', path: '/admin/users', description: 'Assign roles & access' },
            { label: 'Internships', path: '/admin/internships', description: 'Post new roles' },
            { label: 'Certificates', path: '/admin/certificates', description: 'Issue credentials' },
        ]},
        { title: 'Content', icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-400/10', actions: [
            { label: 'Manage Courses', path: '/admin/courses', description: 'Edit playlists' },
            { label: 'Drive Sync', path: '/admin/library', description: 'Manage assets' },
        ]},
        { title: 'System Ops', icon: Cpu, color: 'text-emerald-400', bg: 'bg-emerald-400/10', actions: [
            { label: 'Ops Hub', path: '/ops-admin', description: 'Central operations' },
            { label: 'Settings', path: '/admin/settings', description: 'Platform config' },
        ]},
    ];

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row">
            <AdminSidebar />

            <main className="flex-1 lg:pl-72 flex flex-col min-h-screen overflow-x-hidden">
                <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6 mt-14 lg:mt-0">

                    {/* Header Banner */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/40 via-purple-900/20 to-slate-900 border border-indigo-500/20 p-6 sm:p-8">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-3">
                                <ShieldCheck size={14} /> Owner Access
                            </div>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight mb-1">
                                Super Admin <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Console</span>
                            </h1>
                            <p className="text-slate-400 text-sm font-medium">Manage courses, payments, coupons & platform operations.</p>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                        {tabs.map(tab => (
                            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all whitespace-nowrap ${
                                    activeTab === tab.key
                                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                                        : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:border-slate-600 hover:text-white'
                                }`}>
                                <tab.icon size={16} /> {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* ═══ DASHBOARD TAB ═══ */}
                    {activeTab === 'dashboard' && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {stats.map((stat) => (
                                    <div key={stat.label} className={`relative overflow-hidden bg-slate-900/50 backdrop-blur-sm border ${stat.border} rounded-2xl p-5 transition-all hover:-translate-y-1`}>
                                        <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${stat.color} opacity-10 blur-xl -translate-y-1/2 translate-x-1/2`} />
                                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 shadow-lg`}>
                                            <stat.icon className="w-5 h-5 text-white" />
                                        </div>
                                        <p className="text-2xl sm:text-3xl font-black text-white">{isLoading ? '—' : stat.value.toLocaleString()}</p>
                                        <p className="text-xs text-slate-400 font-semibold mt-1">{stat.label}</p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <h2 className="text-xl font-black text-white mb-4 flex items-center gap-2"><BarChart3 size={20} className="text-primary" /> Command Center</h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                    {quickActionGroups.map((group) => (
                                        <div key={group.title} className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5">
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className={`p-2 rounded-xl ${group.bg} ${group.color}`}><group.icon className="w-5 h-5" /></div>
                                                <h3 className="text-base font-bold text-white">{group.title}</h3>
                                            </div>
                                            <div className="space-y-2">
                                                {group.actions.map((action) => (
                                                    <button key={action.path} onClick={() => router.push(action.path)}
                                                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-800 hover:border-slate-600 hover:bg-slate-800/50 transition-all group/btn">
                                                        <div className="text-left">
                                                            <p className="text-sm font-bold text-slate-200 group-hover/btn:text-white">{action.label}</p>
                                                            <p className="text-[10px] text-slate-500">{action.description}</p>
                                                        </div>
                                                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover/btn:text-primary" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══ COURSES LOCK TAB ═══ */}
                    {activeTab === 'courses' && (
                        <div className="space-y-5">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <Input placeholder="Search courses..." value={courseSearch} onChange={e => setCourseSearch(e.target.value)}
                                        className="pl-10 bg-slate-900/60 border-slate-800 rounded-xl text-white placeholder:text-slate-500" />
                                </div>
                                <div className="flex gap-2">
                                    {(['all', 'locked', 'unlocked'] as const).map(f => (
                                        <button key={f} onClick={() => setCourseFilter(f)}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                                courseFilter === f ? 'bg-primary text-white' : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white'
                                            }`}>
                                            {f === 'all' ? 'All' : f === 'locked' ? '🔒 Locked' : '🔓 Unlocked'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="text-xs text-slate-500 font-semibold">{filteredCourses.length} courses found</div>

                            <div className="grid grid-cols-1 gap-3">
                                {filteredCourses.map(course => (
                                    <div key={course.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                                        course.is_locked
                                            ? 'bg-red-950/20 border-red-500/30'
                                            : 'bg-slate-900/40 border-slate-800/60 hover:border-slate-700'
                                    }`}>
                                        <div className="flex items-center gap-4 flex-1 min-w-0">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                                                course.is_locked ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                                            }`}>
                                                {course.is_locked ? <Lock size={20} /> : <Unlock size={20} />}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-white truncate">{course.title}</p>
                                                <div className="flex items-center gap-3 mt-1 flex-wrap">
                                                    <span className="text-[10px] text-slate-500 font-medium">by {course.owner_name || 'Platform'}</span>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                                        course.course_type === 'paid' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                                                    }`}>{course.course_type === 'paid' ? `₹${course.price}` : 'FREE'}</span>
                                                    <span className="text-[10px] text-slate-500">{course.video_count} videos</span>
                                                    <span className="text-[10px] text-slate-500">{course.enrolled_count} enrolled</span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button size="sm" onClick={() => handleLockToggle(course.id, course.is_locked)}
                                            className={`rounded-xl text-xs font-bold ml-3 ${
                                                course.is_locked
                                                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                                    : 'bg-red-600/80 hover:bg-red-500 text-white'
                                            }`}>
                                            {course.is_locked ? <><Unlock size={14} className="mr-1" /> Unlock</> : <><Lock size={14} className="mr-1" /> Lock</>}
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ═══ PAYMENTS TAB ═══ */}
                    {activeTab === 'payments' && (
                        <div className="space-y-5">
                            {/* Payment Stats */}
                            {paymentAnalytics && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {[
                                        { label: 'Total Revenue', value: `₹${(paymentAnalytics.total_revenue || 0).toLocaleString()}`, icon: IndianRupee, color: 'from-emerald-600 to-emerald-400', border: 'border-emerald-500/30' },
                                        { label: 'Pending', value: paymentAnalytics.pending_count || 0, icon: Clock, color: 'from-amber-600 to-amber-400', border: 'border-amber-500/30' },
                                        { label: 'Verified', value: paymentAnalytics.verified_count || 0, icon: CheckCircle, color: 'from-blue-600 to-blue-400', border: 'border-blue-500/30' },
                                        { label: 'Rejected', value: paymentAnalytics.rejected_count || 0, icon: XCircle, color: 'from-red-600 to-red-400', border: 'border-red-500/30' },
                                    ].map(s => (
                                        <div key={s.label} className={`bg-slate-900/50 border ${s.border} rounded-2xl p-4`}>
                                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center mb-2`}>
                                                <s.icon className="w-4 h-4 text-white" />
                                            </div>
                                            <p className="text-xl font-black text-white">{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</p>
                                            <p className="text-[10px] text-slate-400 font-semibold">{s.label}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Filters */}
                            <div className="flex gap-2 flex-wrap">
                                {(['all', 'PENDING', 'VERIFIED', 'REJECTED'] as const).map(f => (
                                    <button key={f} onClick={() => setPaymentFilter(f)}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                            paymentFilter === f ? 'bg-primary text-white' : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white'
                                        }`}>
                                        {f === 'all' ? 'All' : f === 'PENDING' ? '⏳ Pending' : f === 'VERIFIED' ? '✅ Verified' : '❌ Rejected'}
                                    </button>
                                ))}
                            </div>

                            {/* Payment List */}
                            <div className="space-y-3">
                                {payments.length === 0 && <p className="text-slate-500 text-center py-10 font-medium">No payments found</p>}
                                {payments.map(p => (
                                    <div key={p.id} className={`p-4 rounded-2xl border transition-all ${
                                        p.status === 'PENDING' ? 'bg-amber-950/10 border-amber-500/20' :
                                        p.status === 'VERIFIED' ? 'bg-slate-900/40 border-slate-800/60' :
                                        'bg-red-950/10 border-red-500/20'
                                    }`}>
                                        <div className="flex items-center justify-between flex-wrap gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                                    p.status === 'PENDING' ? 'bg-amber-500/20 text-amber-400' :
                                                    p.status === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400' :
                                                    'bg-red-500/20 text-red-400'
                                                }`}>
                                                    {p.status === 'PENDING' ? <Clock size={18} /> : p.status === 'VERIFIED' ? <CheckCircle size={18} /> : <XCircle size={18} />}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-white">{p.user_name || 'Unknown User'}</p>
                                                    <p className="text-[10px] text-slate-500">{p.user_email} · {p.payment_method || 'N/A'} · {new Date(p.created_at).toLocaleDateString('en-IN')}</p>
                                                    {p.transaction_id && (
                                                        <p className="text-[10px] text-blue-400 font-mono mt-0.5">Ref: {p.transaction_id}</p>
                                                    )}
                                                    <p className="text-[10px] text-slate-600 mt-0.5">{p.entity_type} · ID: {p.entity_id?.substring(0, 8)}...</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="text-right">
                                                    <p className="text-lg font-black text-white">₹{(p.amount || 0).toLocaleString()}</p>
                                                    {p.discount_code && <p className="text-[10px] text-purple-400 font-bold">🎟 {p.discount_code}</p>}
                                                    {p.screenshot_url && (
                                                        <a href={p.screenshot_url.startsWith('drive://') 
                                                            ? `https://drive.google.com/file/d/${p.screenshot_url.replace('drive://', '')}/view` 
                                                            : p.screenshot_url}
                                                            target="_blank" rel="noopener noreferrer"
                                                            className="text-[10px] text-primary hover:underline font-bold flex items-center gap-1 justify-end mt-1">
                                                            📷 View Screenshot
                                                        </a>
                                                    )}
                                                </div>
                                                {p.status === 'PENDING' && (
                                                    <div className="flex gap-2">
                                                        <Button size="sm" onClick={() => handleApprovePayment(p.id)}
                                                            className="bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold">
                                                            <CheckCircle size={14} className="mr-1" /> Approve
                                                        </Button>
                                                        <Button size="sm" onClick={() => setRejectingId(rejectingId === p.id ? null : p.id)}
                                                            className="bg-red-600/80 hover:bg-red-500 rounded-xl text-xs font-bold">
                                                            <XCircle size={14} className="mr-1" /> Reject
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        {rejectingId === p.id && (
                                            <div className="mt-3 flex gap-2">
                                                <Input placeholder="Rejection reason..." value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                                                    className="bg-slate-900/60 border-slate-700 rounded-xl text-white text-xs" />
                                                <Button size="sm" onClick={() => handleRejectPayment(p.id)}
                                                    className="bg-red-600 rounded-xl text-xs font-bold whitespace-nowrap">Confirm Reject</Button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ═══ COUPONS TAB ═══ */}
                    {activeTab === 'coupons' && (
                        <div className="space-y-5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-black text-white flex items-center gap-2"><Ticket size={18} className="text-purple-400" /> Discount Codes</h2>
                                <Button size="sm" onClick={() => setShowCouponForm(!showCouponForm)}
                                    className="bg-primary rounded-xl text-xs font-bold">
                                    <Plus size={14} className="mr-1" /> New Coupon
                                </Button>
                            </div>

                            {/* Create Form */}
                            {showCouponForm && (
                                <div className="bg-slate-900/60 border border-primary/20 rounded-2xl p-5 space-y-4">
                                    <h3 className="text-sm font-bold text-white">Create New Coupon</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Code</label>
                                            <Input placeholder="e.g. FREE100" value={couponForm.code}
                                                onChange={e => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                                                className="bg-slate-950/50 border-slate-700 rounded-xl text-white text-sm" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Type</label>
                                            <select value={couponForm.discount_type}
                                                onChange={e => setCouponForm({ ...couponForm, discount_type: e.target.value as any })}
                                                className="w-full bg-slate-950/50 border border-slate-700 rounded-xl text-white text-sm p-2">
                                                <option value="PERCENTAGE">Percentage (%)</option>
                                                <option value="FIXED">Fixed (₹)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Value</label>
                                            <Input type="number" placeholder="e.g. 100" value={couponForm.discount_value || ''}
                                                onChange={e => setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })}
                                                className="bg-slate-950/50 border-slate-700 rounded-xl text-white text-sm" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Max Uses (0 = Unlimited)</label>
                                            <Input type="number" placeholder="0" value={couponForm.max_uses || ''}
                                                onChange={e => setCouponForm({ ...couponForm, max_uses: Number(e.target.value) })}
                                                className="bg-slate-950/50 border-slate-700 rounded-xl text-white text-sm" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Course ID (empty = all)</label>
                                            <Input placeholder="Leave empty for universal" value={couponForm.applicable_course_id}
                                                onChange={e => setCouponForm({ ...couponForm, applicable_course_id: e.target.value })}
                                                className="bg-slate-950/50 border-slate-700 rounded-xl text-white text-sm" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Description</label>
                                            <Input placeholder="Summer Sale 2026" value={couponForm.description}
                                                onChange={e => setCouponForm({ ...couponForm, description: e.target.value })}
                                                className="bg-slate-950/50 border-slate-700 rounded-xl text-white text-sm" />
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button onClick={handleCreateCoupon} className="bg-primary rounded-xl text-xs font-bold">
                                            <Plus size={14} className="mr-1" /> Create Coupon
                                        </Button>
                                        <Button variant="outline" onClick={() => setShowCouponForm(false)}
                                            className="rounded-xl text-xs border-slate-700 text-slate-400">Cancel</Button>
                                    </div>
                                    {couponForm.discount_type === 'PERCENTAGE' && couponForm.discount_value >= 100 && (
                                        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                                            <AlertTriangle size={14} /> This is a 100% FREE coupon — users will enroll without payment!
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Coupon List */}
                            <div className="space-y-3">
                                {coupons.length === 0 && <p className="text-slate-500 text-center py-10 font-medium">No coupons created yet</p>}
                                {coupons.map(c => (
                                    <div key={c.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                                        c.is_active ? 'bg-slate-900/40 border-slate-800/60' : 'bg-slate-900/20 border-slate-800/30 opacity-60'
                                    }`}>
                                        <div className="flex items-center gap-4 min-w-0 flex-1">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                                                c.discount_type === 'PERCENTAGE' && c.discount_value >= 100
                                                    ? 'bg-amber-500/20 text-amber-400'
                                                    : 'bg-purple-500/20 text-purple-400'
                                            }`}>
                                                {c.discount_type === 'PERCENTAGE' ? <Percent size={20} /> : <IndianRupee size={20} />}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-black text-white font-mono tracking-wider">{c.code}</p>
                                                    <button onClick={() => navigator.clipboard.writeText(c.code)} className="text-slate-500 hover:text-white">
                                                        <Copy size={12} />
                                                    </button>
                                                    {c.discount_type === 'PERCENTAGE' && c.discount_value >= 100 && (
                                                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">100% FREE</span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 mt-1 flex-wrap">
                                                    <span className="text-xs font-bold text-emerald-400">
                                                        {c.discount_type === 'PERCENTAGE' ? `${c.discount_value}% OFF` : `₹${c.discount_value} OFF`}
                                                    </span>
                                                    <span className="text-[10px] text-slate-500">Used: {c.current_uses}/{c.max_uses || '∞'}</span>
                                                    {c.applicable_course_id && <span className="text-[10px] text-blue-400">Course-specific</span>}
                                                    {c.description && <span className="text-[10px] text-slate-500 italic">{c.description}</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 ml-3">
                                            <button onClick={() => handleToggleCoupon(c.id)}
                                                className={`p-2 rounded-xl transition-all ${c.is_active ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-slate-500 hover:bg-slate-800'}`}
                                                title={c.is_active ? 'Deactivate' : 'Activate'}>
                                                {c.is_active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                                            </button>
                                            <button onClick={() => handleDeleteCoupon(c.id)}
                                                className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-all" title="Delete">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
}
