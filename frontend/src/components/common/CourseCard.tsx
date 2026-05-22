"use client";
import { useRouter, usePathname } from "next/navigation";
import { PlayCircle, User, Award, CheckCircle, Clock, IndianRupee, Package } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { getAssetUrl } from "@/services/api";
import type { Playlist, Subject } from '@/types/types';
import Image from 'next/image';

interface CourseCardProps {
    playlist: Playlist;
    subject?: Subject;
    isEnrolled?: boolean;
}

export default function CourseCard({ playlist, subject, isEnrolled }: CourseCardProps) {
    const { user } = useAuth();
    const navigate = useRouter();
    const pathname = usePathname();

    const isFree = !playlist.price || playlist.price === 0;
    const isPaid = playlist.course_type === 'paid' || (!isFree);
    const hasCombo = !!(playlist.linked_internship_id && playlist.combo_price);

    const formatDuration = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
    };

    const slugify = (text: string) => {
        return text
            .toLowerCase()
            .replace(/[^\w ]+/g, '')
            .replace(/ +/g, '-');
    };

    const handleNavigation = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation();

        if (!user) {
            navigate.push(`/login?from=${pathname || '/courses'}`);
            return;
        }
        const slug = slugify(playlist.title);
        navigate.push(`/playlist/${slug}-${playlist.id}`);
    };

    return (
        <Card
            className={`group relative flex flex-col h-full bg-card overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer rounded-2xl ${isPaid
                ? 'border-primary/15 hover:border-primary/30'
                : 'border-border/40 hover:border-border'
                }`}
            onClick={() => handleNavigation()}
            role="button"
            tabIndex={0}
            aria-label={`View ${playlist.title} course details`}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleNavigation();
                }
            }}
        >
            {/* Thumbnail Container */}
            <div className="relative aspect-video overflow-hidden bg-muted">
                {playlist.thumbnail_url ? (
                    <Image
                        src={getAssetUrl(playlist.thumbnail_url, 'medium') || ''}
                        alt={playlist.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                        <PlayCircle className="text-primary/30 w-12 h-12" />
                    </div>
                )}

                {/* Enrolled Badge Overlay */}
                {isEnrolled && (
                    <div className="absolute top-3 right-3 z-20">
                        <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-0 shadow-lg px-2.5 py-0.5 flex items-center gap-1">
                            <CheckCircle size={10} strokeWidth={3} />
                            <span className="text-[10px] font-bold uppercase tracking-tighter">Enrolled</span>
                        </Badge>
                    </div>
                )}

                {/* Price Badge */}
                <div className="absolute top-3 left-3 z-20">
                    {isPaid ? (
                        <span className="badge-paid flex items-center gap-0.5 shadow-lg">
                            <IndianRupee size={10} strokeWidth={3} />
                            {playlist.price}
                        </span>
                    ) : (
                        <span className="badge-free shadow-lg">FREE</span>
                    )}
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Category Badge */}
                {subject && (
                    <Badge
                        className="absolute bottom-3 left-3 shadow-md border-0 text-[10px] sm:text-xs font-bold backdrop-blur-md px-2.5 py-0.5"
                        style={{ backgroundColor: `${subject.color}CC`, color: '#fff' }}
                    >
                        {subject.name}
                    </Badge>
                )}

                {/* Certificate Badge */}
                {playlist.has_certificate && (
                    <div className="absolute bottom-3 right-3 z-10">
                        <Badge className="bg-emerald-500/90 backdrop-blur-sm text-white hover:bg-emerald-600 border-0 shadow-lg px-2 py-0.5 flex items-center gap-1">
                            <Award size={10} strokeWidth={3} />
                            <span className="text-[10px] font-bold uppercase tracking-tighter">Certificate</span>
                        </Badge>
                    </div>
                )}

                {/* Combo Badge */}
                {hasCombo && (
                    <div className="absolute top-3 right-3 z-20">
                        <Badge className="bg-violet-500/90 backdrop-blur-sm text-white hover:bg-violet-600 border-0 shadow-lg px-2 py-0.5 flex items-center gap-1">
                            <Package size={10} strokeWidth={3} />
                            <span className="text-[10px] font-bold uppercase tracking-tighter">Combo</span>
                        </Badge>
                    </div>
                )}

                {/* Play Icon Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 scale-90 group-hover:scale-100">
                    <div className="p-3.5 bg-white/20 backdrop-blur-md rounded-2xl shadow-2xl border border-white/30">
                        <PlayCircle className="text-white w-8 h-8" fill="currentColor" />
                    </div>
                </div>
            </div>

            {/* Content */}
            <CardContent className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
                <div className="space-y-1.5">
                    <h3 className="font-bold text-[13px] sm:text-[15px] leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-200">
                        {playlist.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-muted-foreground text-[11px] font-medium">
                        <User size={12} />
                        <span>HexaCore Expert</span>
                        <span className="w-1 h-1 rounded-full bg-border mx-0.5" />
                        <div className="flex items-center gap-1">
                            <Award size={12} className="text-amber-500" />
                            <span>Top Rated</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <div className="flex items-center gap-2.5 text-[10px] sm:text-xs font-semibold text-muted-foreground">
                        <div className="flex items-center gap-1 bg-muted/50 px-2 py-1 rounded-lg">
                            <PlayCircle size={12} className="text-primary" />
                            <span>{playlist.video_count} Videos</span>
                        </div>
                        <div className="flex items-center gap-1 bg-muted/50 px-2 py-1 rounded-lg">
                            <Clock size={12} className="text-primary" />
                            <span>{formatDuration(playlist.total_duration)}</span>
                        </div>
                    </div>
                </div>
            </CardContent>

            {/* Footer / CTA */}
            <div className="px-3.5 sm:px-4 pb-3.5 sm:pb-4 mt-auto">
                <Button
                    className={`w-full h-10 rounded-xl font-bold text-xs transition-all shadow-none group-hover:shadow-lg ${isEnrolled
                        ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white group-hover:shadow-emerald-500/15'
                        : isPaid
                            ? 'bg-gradient-to-r from-primary/10 to-accent/10 text-primary hover:from-primary hover:to-accent hover:text-white group-hover:shadow-primary/20'
                            : 'bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground group-hover:shadow-primary/20'
                        } border-0`}
                    onClick={(e) => handleNavigation(e)}
                >
                    {isEnrolled ? "Go to Course" : isPaid ? `Enroll — ₹${playlist.price}` : "Enroll Free"}
                </Button>
                {hasCombo && (
                    <p className="text-center text-[10px] font-bold text-violet-500 mt-1.5">
                        🔥 Combo with Internship — ₹{playlist.combo_price}
                    </p>
                )}
            </div>
        </Card>
    );
}
