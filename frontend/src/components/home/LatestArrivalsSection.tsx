"use client";

import { Zap, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import CourseCard from '@/components/common/CourseCard';
import type { Playlist, Subject } from '@/types/types';

interface ArrivalsProps {
  isLoading: boolean;
  courses: Playlist[];
  subjects: Subject[];
  enrolledPlaylists: any[];
  onViewNew: () => void;
}

export default function LatestArrivalsSection({ isLoading, courses, subjects, enrolledPlaylists, onViewNew }: ArrivalsProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg shadow-primary/20" aria-hidden="true">
              <Zap className="text-white fill-white" size={22} />
            </div>
            Latest Arrivals
          </h2>
          <p className="text-muted-foreground font-medium text-sm md:text-base">Freshly added expert content to boost your career.</p>
        </div>
        <Button variant="ghost" className="font-bold text-primary hover:bg-primary/5 rounded-xl group hidden sm:flex" onClick={onViewNew}>
          View New <ChevronRight size={18} className="ml-1 transition-transform group-hover:translate-x-1" />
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
        <Button variant="outline" className="font-bold rounded-xl border-2 border-primary/20" onClick={onViewNew}>
          View All New Courses <ChevronRight size={16} className="ml-1" />
        </Button>
      </div>
    </section>
  );
}
