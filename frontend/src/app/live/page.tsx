"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, Video, PlayCircle, Users, ChevronRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getLiveClasses, getPastSessions } from '@/services/api';
import type { LiveClass } from '@/types/types';
import { format } from 'date-fns';

export default function Live() {
    const router = useRouter();
    const [upcomingClasses, setUpcomingClasses] = useState<LiveClass[]>([]);
    const [pastClasses, setPastClasses] = useState<LiveClass[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [upcoming, past] = await Promise.all([
                    getLiveClasses(),
                    getPastSessions()
                ]);
                setUpcomingClasses(upcoming.filter(c => c.status !== 'completed'));
                setPastClasses(past);
            } catch (err: any) {
                setError(err.message || "Failed to load live classes");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const renderClassCard = (item: LiveClass, isLive: boolean = false) => (
        <Card key={item.id} className="group overflow-hidden border-border/40 hover:shadow-xl transition-all duration-300 rounded-2xl">
            <CardContent className="p-0">
                <div className="relative aspect-video bg-slate-100 overflow-hidden">
                    {item.thumbnail_url ? (
                        <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/5">
                            <Video className="w-12 h-12 text-primary/20" />
                        </div>
                    )}
                    {isLive && (
                        <div className="absolute top-4 left-4">
                            <Badge className="bg-red-500 animate-pulse text-white border-0 px-3 py-1 flex items-center gap-1.5 font-bold">
                                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                LIVE NOW
                            </Badge>
                        </div>
                    )}
                </div>
                <div className="p-5 space-y-4">
                    <div>
                        <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">
                            {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1 font-medium">{item.instructor_name}</p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                        <div className="flex items-center gap-1.5">
                            <Calendar size={14} className="text-primary" />
                            <span>{format(new Date(item.scheduled_at), 'MMM dd, yyyy')}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Clock size={14} className="text-primary" />
                            <span>{format(new Date(item.scheduled_at), 'hh:mm a')}</span>
                        </div>
                    </div>

                    <Button 
                        className={`w-full h-11 rounded-xl font-bold transition-all ${
                            isLive ? 'bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                        }`}
                        onClick={() => window.open(item.join_url, '_blank')}
                    >
                        {isLive ? 'Join Session' : 'Set Reminder'}
                        <ChevronRight size={16} className="ml-1" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );

    if (error) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle size={32} />
                </div>
                <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
                <p className="text-muted-foreground mb-6 max-w-md">{error}</p>
                <Button onClick={() => window.location.reload()} variant="outline">Try Again</Button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            {/* Hero Section */}
            <div className="relative rounded-[2.5rem] bg-slate-900 p-8 sm:p-12 overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-1 space-y-6 text-center md:text-left">
                        <Badge className="bg-primary/20 text-primary border-0 font-black tracking-widest px-4 py-1">LIVE LEARNING</Badge>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight">
                            Learn in real-time with <span className="text-primary italic">HexaCore Experts</span>
                        </h1>
                        <p className="text-lg text-slate-400 font-medium max-w-xl">
                            Interactive live sessions, real-time doubt clearing, and hands-on coding demonstrations. Join our upcoming classes now!
                        </p>
                    </div>
                    <div className="w-full md:w-1/3 aspect-video rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md flex items-center justify-center">
                        <Video size={64} className="text-primary animate-pulse" />
                    </div>
                </div>
            </div>

            {/* Upcoming Classes */}
            <section className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Upcoming Sessions</h2>
                        <p className="text-muted-foreground font-medium">Don't miss out on these scheduled live classes.</p>
                    </div>
                    <Button variant="outline" className="hidden sm:flex rounded-xl font-bold">View full schedule</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {loading ? (
                        [1, 2, 3].map(i => <Skeleton key={i} className="h-[400px] rounded-2xl w-full" />)
                    ) : upcomingClasses.length > 0 ? (
                        upcomingClasses.map(item => renderClassCard(item, item.status === 'live'))
                    ) : (
                        <div className="col-span-full py-12 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                            <Calendar className="mx-auto w-12 h-12 text-muted-foreground opacity-20 mb-4" />
                            <h3 className="font-bold text-xl text-slate-400">No upcoming classes scheduled</h3>
                            <p className="text-slate-400">Check back later for new sessions.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Past Archive */}
            <section className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Past Sessions</h2>
                        <p className="text-muted-foreground font-medium">Caught up with recordings of previous live classes.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {loading ? (
                        [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-[320px] rounded-2xl w-full" />)
                    ) : pastClasses.length > 0 ? (
                        pastClasses.map(item => (
                            <Card key={item.id} className="group overflow-hidden border-border/40 hover:shadow-lg transition-all rounded-2xl">
                                <CardContent className="p-0">
                                    <div className="relative aspect-video bg-slate-100 overflow-hidden">
                                        {item.thumbnail_url ? (
                                            <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-primary/5">
                                                <PlayCircle className="w-10 h-10 text-primary/20" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <PlayCircle className="text-white w-12 h-12" />
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-2">
                                        <h3 className="font-bold text-sm leading-tight line-clamp-2">{item.title}</h3>
                                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                                            {format(new Date(item.scheduled_at), 'MMM dd, yyyy')}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full py-8 text-center text-muted-foreground italic">
                            No past sessions found.
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
