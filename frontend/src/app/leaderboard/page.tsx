"use client";
import { useState, useEffect, useCallback } from 'react';
import { Trophy, Medal, Target, BookOpen, MessageCircle, TrendingUp, Search, Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getLeaderboard } from '@/services/api';
import type { LeaderboardEntry } from '@/types/types';

export default function Leaderboard() {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState<'daily' | 'weekly' | 'all'>('all');

    const loadData = useCallback(async (initial = false) => {
        try {
            if (initial) setLoading(true);
            const data = await getLeaderboard(period);
            setEntries(data);
        } catch (err) {
            console.error("Failed to load leaderboard:", err);
        } finally {
            if (initial) setLoading(false);
        }
    }, [period]);

    useEffect(() => {
        loadData(true);
    }, [loadData]);

    useEffect(() => {
        const onCommunityUpdated = () => loadData(false);
        const onStorage = (e: StorageEvent) => {
            if (e.key === 'community_last_update') {
                loadData(false);
            }
        };
        const onFocus = () => loadData(false);
        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                loadData(false);
            }
        }, 15000);

        window.addEventListener('community:updated', onCommunityUpdated as EventListener);
        window.addEventListener('storage', onStorage);
        window.addEventListener('focus', onFocus);

        return () => {
            window.removeEventListener('community:updated', onCommunityUpdated as EventListener);
            window.removeEventListener('storage', onStorage);
            window.removeEventListener('focus', onFocus);
            window.clearInterval(interval);
        };
    }, [loadData]);

    const topThree = entries.slice(0, 3);
    const others = entries.slice(3);

    const getRankColor = (rank: number) => {
        switch (rank) {
            case 1: return 'text-yellow-500';
            case 2: return 'text-slate-400';
            case 3: return 'text-amber-600';
            default: return 'text-slate-400';
        }
    };

    const getRankBadge = (rank: number) => {
        switch (rank) {
            case 1: return <Crown className="text-yellow-500" size={20} />;
            case 2: return <Medal className="text-slate-400" size={20} />;
            case 3: return <Medal className="text-amber-600" size={20} />;
            default: return <span className="text-lg font-black">{rank}</span>;
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
            {/* Header */}
            <div className="text-center space-y-4">
                <Badge className="bg-primary/10 text-primary border-0 font-black tracking-widest px-4 py-1">WALL OF FAME</Badge>
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight">Student <span className="text-primary">Leaderboard</span></h1>
                <p className="text-muted-foreground font-medium max-w-xl mx-auto">
                    Celebrate our top learners! Rankings are based on course completion, mock test scores, and community contributions.
                </p>
            </div>

            {/* Tabs */}
            <div className="flex justify-center">
                <Tabs defaultValue="all" className="w-[400px]" onValueChange={(v) => setPeriod(v as any)}>
                    <TabsList className="grid w-full grid-cols-3 h-12 rounded-2xl bg-slate-100 p-1">
                        <TabsTrigger value="daily" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Today</TabsTrigger>
                        <TabsTrigger value="weekly" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Weekly</TabsTrigger>
                        <TabsTrigger value="all" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">All Time</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Top 3 Podium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end pt-12">
                {loading ? (
                    [1, 2, 3].map(i => <Skeleton key={i} className="h-64 rounded-3xl w-full" />)
                ) : (
                    <>
                        {/* Rank 2 */}
                        {topThree[1] && (
                            <div className="order-2 md:order-1 flex flex-col items-center space-y-4 pb-4">
                                <div className="relative">
                                    <Avatar className="w-24 h-24 ring-4 ring-slate-100 shadow-xl">
                                        <AvatarImage src={topThree[1].avatar_url || ''} />
                                        <AvatarFallback className="text-2xl font-bold">{topThree[1].username[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-2 -right-2 bg-slate-100 w-10 h-10 rounded-full flex items-center justify-center shadow-md">
                                        <Medal className="text-slate-400" size={20} />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <h3 className="font-bold text-lg">{topThree[1].full_name || topThree[1].username}</h3>
                                    <p className="text-primary font-black text-xl">{topThree[1].score} pts</p>
                                </div>
                                <div className="w-full h-24 bg-slate-100 rounded-t-3xl flex items-center justify-center pt-4">
                                    <span className="text-4xl font-black text-slate-300">2nd</span>
                                </div>
                            </div>
                        )}

                        {/* Rank 1 */}
                        {topThree[0] && (
                            <div className="order-1 md:order-2 flex flex-col items-center space-y-6">
                                <Crown className="text-yellow-500 animate-bounce" size={48} />
                                <div className="relative">
                                    <Avatar className="w-32 h-32 ring-8 ring-yellow-500/20 shadow-2xl scale-110">
                                        <AvatarImage src={topThree[0].avatar_url || ''} />
                                        <AvatarFallback className="text-4xl font-bold">{topThree[0].username[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-4 -right-2 bg-yellow-500 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-4 border-white">
                                        <Trophy className="text-white" size={24} />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <h3 className="font-black text-2xl">{topThree[0].full_name || topThree[0].username}</h3>
                                    <p className="text-primary font-black text-3xl">{topThree[0].score} pts</p>
                                </div>
                                <div className="w-full h-40 bg-slate-900 rounded-t-[3rem] shadow-2xl flex flex-col items-center justify-center pt-6 text-white overflow-hidden relative">
                                    <div className="absolute inset-0 bg-primary/20 blur-3xl" />
                                    <span className="relative z-10 text-6xl font-black opacity-40">1st</span>
                                    <Badge className="relative z-10 bg-primary mb-2">CHAMPION</Badge>
                                </div>
                            </div>
                        )}

                        {/* Rank 3 */}
                        {topThree[2] && (
                            <div className="order-3 flex flex-col items-center space-y-4 pb-2">
                                <div className="relative">
                                    <Avatar className="w-20 h-20 ring-4 ring-amber-50 shadow-lg">
                                        <AvatarImage src={topThree[2].avatar_url || ''} />
                                        <AvatarFallback className="text-xl font-bold">{topThree[2].username[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-2 -right-2 bg-amber-50 w-8 h-8 rounded-full flex items-center justify-center shadow-sm">
                                        <Medal className="text-amber-600" size={16} />
                                    </div>
                                </div>
                                <div className="text-center">
                                    <h3 className="font-bold text-base">{topThree[2].full_name || topThree[2].username}</h3>
                                    <p className="text-primary font-black text-lg">{topThree[2].score} pts</p>
                                </div>
                                <div className="w-full h-16 bg-amber-50 rounded-t-3xl flex items-center justify-center pt-4">
                                    <span className="text-3xl font-black text-amber-200">3rd</span>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Detailed Stats List */}
            <Card className="border-0 shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                <CardContent className="p-0">
                    <div className="bg-slate-50 border-b p-6 grid grid-cols-12 gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <div className="col-span-1 text-center">Rank</div>
                        <div className="col-span-5 sm:col-span-4">Student</div>
                        <div className="col-span-3 sm:col-span-2 text-center hidden sm:block">Courses</div>
                        <div className="col-span-3 sm:col-span-2 text-center">Doubts</div>
                        <div className="col-span-3 sm:col-span-3 text-right">Points</div>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {loading ? (
                            [1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-20 w-full" />)
                        ) : others.length > 0 ? (
                            others.map((item) => (
                                <div key={item.user_id} className="p-6 grid grid-cols-12 gap-4 items-center hover:bg-slate-50 transition-colors group">
                                    <div className="col-span-1 text-center">
                                        <span className="text-lg font-black text-slate-300">{item.rank}</span>
                                    </div>
                                    <div className="col-span-5 sm:col-span-4 flex items-center gap-4">
                                        <Avatar className="h-10 w-10 sm:h-12 sm:w-12 ring-2 ring-white">
                                            <AvatarImage src={item.avatar_url || ''} />
                                            <AvatarFallback className="font-bold">{item.username[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h4 className="font-bold text-sm sm:text-base group-hover:text-primary transition-colors">{item.full_name || item.username}</h4>
                                            <Badge variant="outline" className="text-[9px] h-4 font-bold border-slate-200 text-slate-400">BRONZE MEMBER</Badge>
                                        </div>
                                    </div>
                                    <div className="col-span-3 sm:col-span-2 text-center hidden sm:block font-bold text-slate-600">
                                        <div className="flex items-center justify-center gap-1">
                                            <BookOpen size={14} className="text-primary/50" />
                                            {item.courses_completed}
                                        </div>
                                    </div>
                                    <div className="col-span-3 sm:col-span-2 text-center font-bold text-slate-600">
                                        <div className="flex items-center justify-center gap-1">
                                            <MessageCircle size={14} className="text-primary/50" />
                                            {item.doubts_solved}
                                        </div>
                                    </div>
                                    <div className="col-span-3 sm:col-span-3 text-right">
                                        <span className="text-lg sm:text-xl font-black text-primary">{item.score} <span className="text-[10px] text-slate-300">pts</span></span>
                                    </div>
                                </div>
                            ))
                        ) : entries.length <= 3 && !loading ? (
                            <div className="p-12 text-center text-slate-400 italic">No more students in the list yet.</div>
                        ) : null}
                    </div>
                </CardContent>
            </Card>

            {/* Footer / Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="flex items-center gap-4 p-6 bg-blue-50 rounded-3xl group hover:bg-blue-100 transition-colors">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <Target className="text-blue-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-1">Weekly Goal</p>
                        <p className="text-sm font-bold text-blue-900">+500 pts available</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 p-6 bg-purple-50 rounded-3xl group hover:bg-purple-100 transition-colors">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <TrendingUp className="text-purple-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-purple-400 mb-1">Your Rank Up</p>
                        <p className="text-sm font-bold text-purple-900">Top 5% this month</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 p-6 bg-orange-50 rounded-3xl group hover:bg-orange-100 transition-colors">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <MessageCircle className="text-orange-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-orange-400 mb-1">Doubt Bonus</p>
                        <p className="text-sm font-bold text-orange-900">Help others, get extra pts</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
