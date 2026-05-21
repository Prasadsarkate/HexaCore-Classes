"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getPlaylistById, getPlaylistVideos, getPlaylistPDFs, getSubjects } from '@/services/api';
import type { Playlist, Video, PDF, Subject } from '@/types/types';
import PlaylistClient from '@/components/course/PlaylistClient';
import { Skeleton } from '@/components/ui/skeleton';

export default function PlaylistPageClient() {
  const params = useParams();
  const id = params?.id as string;
  const navigate = useRouter();
  
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [pdfs, setPdfs] = useState<PDF[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getValidId = () => {
    let activeId = id;
    
    // RegEx to match standard UUID at the end of a string (since slugs are course-title-uuid)
    const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (activeId === 'id' && typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/');
      const playlistIdx = parts.indexOf('playlist');
      if (playlistIdx !== -1 && parts[playlistIdx + 1]) {
        activeId = parts[playlistIdx + 1];
      } else {
        activeId = parts[parts.length - 1];
      }
    }

    if (activeId && activeId.includes('-')) {
        const match = activeId.match(uuidRegex);
        if (match) return match[0];
    }
    
    return activeId;
  };

  useEffect(() => {
    const activeId = getValidId();
    if (activeId && activeId !== 'id') {
      loadData(activeId);
    } else if (activeId === 'id') {
      setIsLoading(false);
    }
  }, [id]);

  const loadData = async (activeId: string) => {
    setIsLoading(true);
    try {
      const [p, v, d, s] = await Promise.all([
        getPlaylistById(activeId),
        getPlaylistVideos(activeId),
        getPlaylistPDFs(activeId),
        getSubjects()
      ]);
      setPlaylist(p);
      setVideos(v || []);
      setPdfs(d || []);
      setSubjects(s || []);
    } catch (error) {
      console.error("Failed to load playlist data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-12 w-3/4 rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-3xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-full w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!playlist) {
    if (isLoading) return null; // Should be handled by skeleton but just in case
    return <div className="p-20 text-center space-y-4">
      <h3 className="text-xl font-bold">Course not found</h3>
      <p className="text-slate-500">The course you are looking for might have been moved or deleted.</p>
    </div>;
  }

  return (
    <PlaylistClient
      playlist={playlist || {} as Playlist}
      videos={videos}
      pdfs={pdfs}
      subjects={subjects}
    />
  );
}
