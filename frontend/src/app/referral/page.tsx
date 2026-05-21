"use client";

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    Copy, Check, Share2, Gift, Users, IndianRupee,
    Sparkles, ChevronRight, MessageCircle,
    Send, Twitter, Linkedin, Link2, Percent,
    Star, Loader2, Clock, XCircle, CheckCircle2,
    AlertCircle, History, UserPlus, TrendingUp
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { getMyReferralCode, getReferralStats, getReferralHistory } from '@/services/api';
import { getAssetUrl } from '@/services/api';
import PageMeta from '@/components/common/PageMeta';

interface ReferralStats {
    total_referrals: number;
    successful_referrals: number;
    pending_referrals: number;
    expired_referrals: number;
    total_earnings: number;
    pending_rewards: number;
}

interface ReferredUser {
    id: string;
    full_name: string | null;
    email: string | null;
    username: string;
    avatar_url: string | null;
    joined_at: string | null;
}

interface ReferralEntry {
    id: string;
    referral_code: string;
    status: 'PENDING' | 'SUCCESSFUL' | 'EXPIRED';
    discount_percent: number;
    referrer_redeemed: boolean;
    referred_redeemed: boolean;
    created_at: string | null;
    updated_at: string | null;
    referred_user: ReferredUser | null;
}

export default function ReferralPage() {
    const { user, profile } = useAuth();
    const router = useRouter();
    const [copied, setCopied] = useState(false);
    const [referralCode, setReferralCode] = useState('');
    const [referralLink, setReferralLink] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'all' | 'successful' | 'pending' | 'expired'>('all');
    const inputRef = useRef<HTMLInputElement>(null);

    const [stats, setStats] = useState<ReferralStats>({
        total_referrals: 0, successful_referrals: 0, pending_referrals: 0,
        expired_referrals: 0, total_earnings: 0, pending_rewards: 0,
    });
    const [history, setHistory] = useState<ReferralEntry[]>([]);

    useEffect(() => {
        if (!user) { router.push('/login?from=/referral'); return; }
        const userId = profile?.id || user.uid;
        if (userId) loadReferralData(userId);
    }, [user, profile, router]);

    const loadReferralData = async (userId: string) => {
        setIsLoading(true);
        try {
            const [codeRes, statsRes, historyRes] = await Promise.all([
                getMyReferralCode(userId),
                getReferralStats(userId),
                getReferralHistory(userId),
            ]);
            setReferralCode(codeRes.referral_code);
            const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://hexacoreclasses.in';
            setReferralLink(`${baseUrl}/login?ref=${codeRes.referral_code}`);
            setStats(statsRes as ReferralStats);
            setHistory(historyRes as ReferralEntry[]);
        } catch (err) {
            console.error('Failed to load referral data:', err);
            const name = profile?.full_name?.replace(/\s+/g, '').toUpperCase().slice(0, 4) || 'HEXA';
            const idPart = userId.replace(/-/g, '').slice(0, 6).toUpperCase();
            const fallbackCode = `${name}${idPart}`;
            setReferralCode(fallbackCode);
            const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://hexacoreclasses.in';
            setReferralLink(`${baseUrl}/login?ref=${fallbackCode}`);
        } finally { setIsLoading(false); }
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(referralLink);
            setCopied(true); toast.success('Referral link copied!');
            setTimeout(() => setCopied(false), 2500);
        } catch {
            inputRef.current?.select(); document.execCommand('copy');
            setCopied(true); toast.success('Referral link copied!');
            setTimeout(() => setCopied(false), 2500);
        }
    };

    const shareVia = (platform: string) => {
        const msg = encodeURIComponent(`🎓 Join HexaCore Classes and get premium tech courses!\n\nUse my referral for 10% off!\n\n${referralLink}`);
        const urls: Record<string, string> = {
            whatsapp: `https://wa.me/?text=${msg}`,
            telegram: `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Join HexaCore Classes! 10% off 🎓')}`,
            twitter: `https://twitter.com/intent/tweet?text=${msg}`,
            linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`,
        };
        if (urls[platform]) window.open(urls[platform], '_blank', 'noopener,noreferrer');
    };

    const filteredHistory = history.filter(r => activeTab === 'all' || r.status === activeTab.toUpperCase());

    const statusConfig = {
        SUCCESSFUL: { color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20', icon: CheckCircle2, label: 'Successful' },
        PENDING: { color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20', icon: Clock, label: 'Pending' },
        EXPIRED: { color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20', icon: XCircle, label: 'Expired' },
    };

    if (!user) return null;

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20">
            <PageMeta title="Referral Program" description="Refer friends and earn 10% discount." keywords="referral, discount, HexaCore" />

            {/* Hero */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-6 sm:p-8 lg:p-10 text-white">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10" />
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold uppercase tracking-wider">
                            <Gift size={14} /> Referral Program
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                            Refer &amp; Earn <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">10% Off</span>
                        </h1>
                        <p className="text-slate-400 font-medium max-w-md">
                            Share with friends. When they buy a course, you both get <span className="text-white font-bold">10% discount</span>!
                        </p>
                    </div>
                    <div className="flex gap-4 shrink-0">
                        {[{ icon: Gift, title: 'Friend Gets', value: '10% OFF', color: 'from-emerald-500 to-teal-600' },
                          { icon: IndianRupee, title: 'You Get', value: '10% OFF', color: 'from-primary to-accent' }].map((r, i) => (
                            <motion.div key={r.title} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.1 }}
                                className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-center min-w-[120px]">
                                <div className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${r.color} flex items-center justify-center shadow-lg mb-2`}>
                                    <r.icon className="text-white w-5 h-5" />
                                </div>
                                <p className="text-2xl font-extrabold">{r.value}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{r.title}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Code & Share */}
            <Card className="border border-border/50 rounded-3xl shadow-xl shadow-primary/5">
                <CardContent className="p-5 sm:p-8 space-y-6">
                    <div className="text-center space-y-2">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Your Referral Code</p>
                        {isLoading ? (
                            <div className="flex justify-center py-4"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                        ) : (
                            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-primary/5 to-accent/5 border-2 border-dashed border-primary/20">
                                <span className="text-2xl sm:text-3xl font-black tracking-[0.15em] gradient-text">{referralCode}</span>
                                <button onClick={handleCopy} className="p-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary transition-all hover:scale-105 active:scale-95">
                                    {copied ? <Check size={18} /> : <Copy size={18} />}
                                </button>
                            </div>
                        )}
                    </div>
                    {!isLoading && (
                        <div className="space-y-3">
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest text-center">Your Referral Link</p>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input ref={inputRef} value={referralLink} readOnly className="pl-11 pr-4 h-13 rounded-xl bg-muted/30 border-border/50 text-sm font-medium" onClick={e => (e.target as HTMLInputElement).select()} />
                                </div>
                                <Button onClick={handleCopy} className={`h-13 px-6 rounded-xl font-bold ${copied ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/25'}`}>
                                    {copied ? <><Check size={16} className="mr-2" /> Copied!</> : <><Copy size={16} className="mr-2" /> Copy</>}
                                </Button>
                            </div>
                        </div>
                    )}
                    <div className="space-y-3">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest text-center">Share via</p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            {[{ n: 'WhatsApp', icon: MessageCircle, c: 'bg-green-500 hover:bg-green-600', p: 'whatsapp' },
                              { n: 'Telegram', icon: Send, c: 'bg-sky-500 hover:bg-sky-600', p: 'telegram' },
                              { n: 'Twitter', icon: Twitter, c: 'bg-slate-800 hover:bg-slate-900', p: 'twitter' },
                              { n: 'LinkedIn', icon: Linkedin, c: 'bg-blue-600 hover:bg-blue-700', p: 'linkedin' }].map(b => (
                                <Button key={b.n} onClick={() => shareVia(b.p)} className={`${b.c} text-white rounded-xl h-12 px-5 font-bold text-sm gap-2 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all`}>
                                    <b.icon size={18} />{b.n}
                                </Button>
                            ))}
                            <Button onClick={() => navigator.share ? navigator.share({ title: 'Join HexaCore', text: '10% off!', url: referralLink }) : handleCopy()} variant="outline" className="rounded-xl h-12 px-5 font-bold text-sm gap-2 border-2 hover:scale-[1.02]">
                                <Share2 size={18} /> More
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Tracking Stats */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <div className="flex items-center gap-2 mb-5">
                    <TrendingUp size={20} className="text-primary" />
                    <h2 className="text-xl font-extrabold text-foreground">Referral Tracking</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {[
                        { label: 'Total Referrals', value: stats.total_referrals, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20' },
                        { label: 'Successful', value: stats.successful_referrals, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                        { label: 'Pending', value: stats.pending_referrals, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20' },
                        { label: 'Expired', value: stats.expired_referrals, icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20' },
                        { label: 'Total Earned', value: `${stats.total_earnings}%`, icon: Percent, color: 'text-violet-500', bg: 'bg-violet-500/10 border-violet-500/20' },
                        { label: 'To Redeem', value: stats.pending_rewards, icon: Star, color: 'text-pink-500', bg: 'bg-pink-500/10 border-pink-500/20' },
                    ].map(s => (
                        <Card key={s.label} className={`border rounded-2xl ${s.bg}`}>
                            <CardContent className="p-3.5 text-center space-y-1.5">
                                <s.icon className={`w-5 h-5 mx-auto ${s.color}`} />
                                <p className={`text-xl font-extrabold ${s.color}`}>{isLoading ? '—' : s.value}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-tight">{s.label}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </motion.div>

            {/* Referral History */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-2">
                        <History size={20} className="text-primary" />
                        <h2 className="text-xl font-extrabold text-foreground">Referral History</h2>
                        {history.length > 0 && <Badge className="bg-primary/10 text-primary border-0 text-xs font-bold">{history.length}</Badge>}
                    </div>
                    <div className="flex gap-1.5 bg-muted/30 p-1 rounded-xl">
                        {(['all', 'successful', 'pending', 'expired'] as const).map(tab => (
                            <button key={tab} onClick={() => setActiveTab(tab)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${activeTab === tab ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                                {tab} {tab !== 'all' && <span className="ml-1 opacity-60">({tab === 'successful' ? stats.successful_referrals : tab === 'pending' ? stats.pending_referrals : stats.expired_referrals})</span>}
                            </button>
                        ))}
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
                ) : filteredHistory.length === 0 ? (
                    <Card className="border border-border/50 rounded-2xl">
                        <CardContent className="p-10 text-center space-y-3">
                            <div className="w-16 h-16 mx-auto rounded-full bg-muted/50 flex items-center justify-center">
                                <UserPlus className="w-7 h-7 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-bold text-foreground">
                                {activeTab === 'all' ? 'No Referrals Yet' : `No ${activeTab} referrals`}
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                                {activeTab === 'all' ? 'Share your referral link with friends to start earning discounts!' : `You don't have any ${activeTab} referrals right now.`}
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {filteredHistory.map((entry, i) => {
                            const sc = statusConfig[entry.status];
                            const u = entry.referred_user;
                            return (
                                <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                                    <Card className="border border-border/50 rounded-2xl hover:border-primary/10 hover:shadow-md transition-all group">
                                        <CardContent className="p-4 sm:p-5">
                                            <div className="flex items-start gap-4">
                                                {/* Avatar */}
                                                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center shrink-0 overflow-hidden">
                                                    {u?.avatar_url ? (
                                                        <img src={getAssetUrl(u.avatar_url, 'thumb')} alt="" className="w-full h-full object-cover rounded-xl" />
                                                    ) : (
                                                        <span className="text-sm font-bold text-primary">{u?.full_name?.charAt(0)?.toUpperCase() || u?.username?.charAt(0)?.toUpperCase() || '?'}</span>
                                                    )}
                                                </div>

                                                {/* Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1">
                                                        <div>
                                                            <p className="font-bold text-foreground text-sm truncate">
                                                                {u?.full_name || u?.username || 'Unknown User'}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground truncate">{u?.email || ''}</p>
                                                        </div>
                                                        <Badge className={`${sc.bg} ${sc.color} border text-[10px] font-bold shrink-0 gap-1`}>
                                                            <sc.icon size={10} /> {sc.label}
                                                        </Badge>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[11px] text-muted-foreground">
                                                        {entry.created_at && (
                                                            <span className="flex items-center gap-1"><Clock size={10} /> Referred: {entry.created_at}</span>
                                                        )}
                                                        {u?.joined_at && (
                                                            <span className="flex items-center gap-1"><UserPlus size={10} /> Joined: {u.joined_at}</span>
                                                        )}
                                                        <span className="flex items-center gap-1"><Gift size={10} /> Discount: {entry.discount_percent}%</span>
                                                    </div>

                                                    {/* Redemption status */}
                                                    {entry.status === 'SUCCESSFUL' && (
                                                        <div className="flex gap-3 mt-2.5">
                                                            <span className={`text-[10px] font-bold uppercase tracking-wider ${entry.referrer_redeemed ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                                {entry.referrer_redeemed ? '✓ You redeemed' : '⏳ Your discount pending'}
                                                            </span>
                                                            <span className={`text-[10px] font-bold uppercase tracking-wider ${entry.referred_redeemed ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                                {entry.referred_redeemed ? '✓ Friend redeemed' : '⏳ Friend hasn\'t redeemed'}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </motion.div>

            {/* How It Works */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="space-y-5">
                <h2 className="text-xl font-extrabold text-center">How It <span className="gradient-text">Works</span></h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[{ s: '1', t: 'Share Link', d: 'Send your referral link' },
                      { s: '2', t: 'Friend Signs Up', d: 'They create an account' },
                      { s: '3', t: 'Friend Buys Course', d: 'They purchase a paid course' },
                      { s: '4', t: 'Both Get 10% Off', d: 'Discount for you & friend!' }].map(item => (
                        <Card key={item.s} className="border border-border/50 rounded-2xl group hover:border-primary/20 hover:shadow-lg transition-all hover:-translate-y-0.5">
                            <CardContent className="p-4 text-center space-y-2">
                                <div className="w-9 h-9 mx-auto rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-black shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">{item.s}</div>
                                <h3 className="font-bold text-foreground text-sm">{item.t}</h3>
                                <p className="text-xs text-muted-foreground">{item.d}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </motion.div>

            {/* Terms */}
            <Card className="border border-border/50 rounded-2xl">
                <CardContent className="p-5 sm:p-6">
                    <h3 className="font-bold text-foreground flex items-center gap-2 mb-3"><Sparkles size={16} className="text-primary" /> Program Terms</h3>
                    <ul className="space-y-1.5 text-sm text-muted-foreground">
                        {['Both parties get 10% off on any paid course after successful referral.',
                          'Referral is successful when friend purchases a paid course.',
                          'Discounts valid for 30 days. Unlimited referrals allowed.',
                          'Cannot combine with other offers. HexaCore may modify terms anytime.'].map((t, i) => (
                            <li key={i} className="flex items-start gap-2"><ChevronRight size={14} className="mt-0.5 text-primary shrink-0" /><span>{t}</span></li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}
