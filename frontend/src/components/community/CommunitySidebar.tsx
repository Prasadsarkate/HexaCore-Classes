"use client";
import { Users, MessageSquare, Award, UserPlus, Code2, ShieldCheck, Trophy, Crown, Medal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getCommunityStats, getAssetUrl } from '@/services/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const CHANNELS = [
    { id: 'general', name: 'General', icon: MessageSquare },
    { id: 'web-dev', name: 'Web-Development', icon: Code2 },
    { id: 'cyber', name: 'Cyber-Security', icon: ShieldCheck },
    { id: 'showcase', name: 'Project-Showcase', icon: Trophy },
];

interface CommunitySidebarProps {
    activeChannel: string;
    onChannelChange: (id: string) => void;
}

export default function CommunitySidebar({ activeChannel, onChannelChange }: CommunitySidebarProps) {
    const router = useRouter();
    const [stats, setStats] = useState<{ channels: Record<string, number>, contributors: any[] } | null>(null);

    const loadStats = useCallback(async () => {
        try {
            const data = await getCommunityStats();
            setStats(data);
        } catch (error) {
            console.error("Failed to load community stats", error);
        }
    }, []);

    useEffect(() => {
        loadStats();
    }, [loadStats]);

    useEffect(() => {
        const onCommunityUpdated = () => loadStats();
        const onStorage = (e: StorageEvent) => {
            if (e.key === 'community_last_update') {
                loadStats();
            }
        };
        const onFocus = () => loadStats();
        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                loadStats();
            }
        }, 10000);

        window.addEventListener('community:updated', onCommunityUpdated as EventListener);
        window.addEventListener('storage', onStorage);
        window.addEventListener('focus', onFocus);

        return () => {
            window.removeEventListener('community:updated', onCommunityUpdated as EventListener);
            window.removeEventListener('storage', onStorage);
            window.removeEventListener('focus', onFocus);
            window.clearInterval(interval);
        };
    }, [loadStats]);

    return (
        <aside className="w-full space-y-8 sticky top-24">
            {/* Channels Navigation */}
            <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm">
                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6 px-2 flex items-center gap-2">
                    <Users size={14} className="text-primary" /> Discussion Channels
                </h3>
                <nav className="space-y-2">
                    {CHANNELS.map((channel) => (
                        <button
                            key={channel.id}
                            onClick={() => onChannelChange(channel.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all duration-300 ${activeChannel === channel.id
                                ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]"
                                : "text-slate-600 hover:bg-slate-50/90 hover:text-primary hover:shadow-sm hover:translate-x-0.5"
                                }`}
                        >
                            <channel.icon size={17} className={activeChannel === channel.id ? "animate-pulse" : ""} />
                            {channel.name}
                            {(stats?.channels[channel.id] || 0) > 0 && (
                                <Badge className={`ml-auto border-0 text-[10px] h-5 ${activeChannel === channel.id ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                                    }`}>{stats?.channels[channel.id]}</Badge>
                            )}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Top Contributors */}
            <div className="bg-white rounded-[2.5rem] p-6 text-slate-900 border border-slate-100 shadow-sm overflow-hidden relative animate-in fade-in slide-in-from-left-2">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6 px-2 relative z-10 flex items-center gap-2">
                    <Award size={14} className="text-primary" /> Top Contributors
                </h3>

                <div className="space-y-3 relative z-10">
                    {stats?.contributors.slice(0, 3).map((user, idx) => (
                        <div key={user.id} className="flex items-center gap-3 group p-3 rounded-2xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:shadow-sm transition-all">
                            <div className="relative">
                                <Avatar className="w-10 h-10 rounded-xl border border-slate-200 transition-transform group-hover:scale-110">
                                    <AvatarImage src={getAssetUrl(user.avatar_url ?? undefined)} alt={user.username} />
                                    <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs uppercase">
                                        {(user.username || 'U').slice(0, 2)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg z-10 ${idx === 0 ? 'bg-amber-400 text-amber-900' :
                                    idx === 1 ? 'bg-slate-300 text-slate-800' :
                                        idx === 2 ? 'bg-orange-400 text-orange-950' :
                                            'bg-primary text-white'
                                    }`}>
                                    {idx === 0 ? <Crown size={12} /> : idx === 1 || idx === 2 ? <Medal size={12} /> : (user.badge || idx + 1)}
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate group-hover:text-primary transition-colors text-slate-700">{user.username}</p>
                                <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-tighter">{user.points} Points</p>
                            </div>
                        </div>
                    ))}
                    {(!stats || stats.contributors.length === 0) && (
                        <div className="text-center py-4 space-y-1">
                            <p className="text-[10px] text-slate-500 font-bold uppercase">No data yet</p>
                            <p className="text-[11px] text-slate-500">Start posting to appear here.</p>
                        </div>
                    )}
                </div>

                <Button
                    variant="ghost"
                    className="w-full mt-6 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                    onClick={() => router.push('/leaderboard')}
                >
                    <UserPlus size={14} className="mr-2" /> View Leaderboard
                </Button>
            </div>
        </aside>
    );
}
