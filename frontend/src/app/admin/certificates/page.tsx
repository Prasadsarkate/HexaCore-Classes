"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getPlaylists, togglePlaylistCertificate } from '@/services/api';
import type { Playlist } from '@/types/types';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, PlayCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function AdminCertificates() {
    const { profile } = useAuth();
    const navigate = useRouter();
    const { toast } = useToast();
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [togglingId, setTogglingId] = useState<string | null>(null);

    useEffect(() => {
        if (!profile || profile.role !== 'super_admin') {
            navigate.replace(profile ? '/admin' : '/');
            return;
        }
        loadData();
    }, [profile, navigate]);

    const loadData = async () => {
        setIsLoading(true);
        const data = await getPlaylists();
        setPlaylists(data || []);
        setIsLoading(false);
    };

    const handleToggle = async (id: string, currentStatus: boolean) => {
        setTogglingId(id);
        const { error } = await togglePlaylistCertificate(id);
        setTogglingId(null);

        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else {
            toast({ 
                title: "Success", 
                description: currentStatus ? "Certification disabled" : "Certification enabled successfully!" 
            });
            // Update local state
            setPlaylists(prev => prev.map(p => p.id === id ? { ...p, has_certificate: !currentStatus } : p));
        }
    };

    const filteredPlaylists = playlists.filter(p => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AdminLayout 
            title="Manage Playlist Certificates" 
            subtitle="Toggle certificates on specific playlists effortlessly."
        >
            <div className="space-y-6">
                {/* Search Toolbar */}
                <div className="flex items-center gap-4 max-w-md">
                    <div className="relative flex-1">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <Input 
                            placeholder="Search playlists..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-slate-900 border-slate-800 text-white pl-11 rounded-xl focus:ring-primary"
                        />
                    </div>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-3xl bg-slate-900" />)}
                    </div>
                ) : filteredPlaylists.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredPlaylists.map((p) => (
                            <Card key={p.id} className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden hover:border-slate-700 transition-all shadow-xl shadow-black/20">
                                <CardContent className="p-6 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                            <PlayCircle size={24} />
                                        </div>
                                        <div className="space-y-0.5">
                                            <h3 className="font-bold text-white text-base max-w-[180px] truncate" title={p.title}>{p.title}</h3>
                                            <p className="text-xs text-slate-500">Subject: {p.subject ? p.subject.name : "..."}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className={`text-xs font-black uppercase tracking-widest ${p.has_certificate ? 'text-emerald-500' : 'text-slate-500'}`}>
                                            {p.has_certificate ? 'Active' : 'Off'}
                                        </div>
                                        <Switch 
                                            checked={!!p.has_certificate}
                                            disabled={togglingId === p.id}
                                            onCheckedChange={() => handleToggle(p.id, !!p.has_certificate)}
                                            className="data-[state=checked]:bg-emerald-500"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="py-20 text-center text-slate-500">
                        No playlists found matching "{searchQuery}"
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
