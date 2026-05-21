"use client";

import { Award, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import CourseCard from '@/components/common/CourseCard';
import type { Playlist, Subject } from '@/types/types';

interface CertificateProps {
  isLoading: boolean;
  courses: Playlist[];
  subjects: Subject[];
  enrolledPlaylists: any[];
  onExploreAll: () => void;
}

export default function CertificateSection({ isLoading, courses, subjects, enrolledPlaylists, onExploreAll }: CertificateProps) {
  // Filter courses/playlists where the parent subject has_certificate === true
  const certCourses = courses.filter(playlist => playlist.has_certificate === true);

  if (!isLoading && certCourses.length === 0) return null; // Don't render if empty

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-black tracking-tighter text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center" aria-hidden="true">
              <Award className="text-emerald-600" size={24} />
            </div>
            Certification Programs
          </h2>
          <p className="text-slate-500 font-medium">Verify your skills and boost your career with verifiable certificates.</p>
        </div>
        <Button variant="ghost" className="font-extrabold text-primary hover:bg-primary/5 rounded-xl group" onClick={onExploreAll}>
          View All <ChevronRight size={18} className="ml-1 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        {isLoading ? (
          [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-80 rounded-[2.5rem]" />)
        ) : (
          certCourses.map(playlist => (
            <CourseCard
              key={playlist.id}
              playlist={playlist}
              subject={subjects.find(s => s.id === playlist.subject_id)}
              isEnrolled={enrolledPlaylists.some(p => p.playlist_id === playlist.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}
