"use client";

import { Flame, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import CourseCard from '@/components/common/CourseCard';
import type { Playlist, Subject } from '@/types/types';

interface TrendingProps {
  isLoading: boolean;
  courses: Playlist[];
  subjects: Subject[];
  enrolledPlaylists: any[];
  onExploreAll: () => void;
}

export default function TrendingSection({ isLoading, courses, subjects, enrolledPlaylists, onExploreAll }: TrendingProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20" aria-hidden="true">
              <Flame className="text-white" size={22} />
            </div>
            Trending Courses
          </h2>
          <p className="text-muted-foreground font-medium text-sm md:text-base">Top-rated classes that everyone is talking about.</p>
        </div>
        <Button variant="ghost" className="font-bold text-primary hover:bg-primary/5 rounded-xl group hidden sm:flex" onClick={onExploreAll}>
          Explore All <ChevronRight size={18} className="ml-1 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {isLoading ? (
          [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-80 rounded-3xl" />)
        ) : (
          courses.map(playlist => (
            <CourseCard
              key={playlist.id}
              playlist={playlist}
              subject={subjects.find(s => s.id === playlist.subject_id)}
              isEnrolled={enrolledPlaylists.some(p => p.playlist_id === playlist.id)}
            />
          ))
        )}
      </div>
      <div className="sm:hidden text-center">
        <Button variant="outline" className="font-bold rounded-xl border-2 border-primary/20" onClick={onExploreAll}>
          Explore All Courses <ChevronRight size={16} className="ml-1" />
        </Button>
      </div>
    </section>
  );
}
