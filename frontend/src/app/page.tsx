"use client";

import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Search, ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { getSubjects, getRecentPDFs, getPlaylists, getUserProgress, getArticles, getPlatformStats } from '@/services/api';
import type { PDF, Playlist, Subject, Article } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';
import CourseCard from '@/components/common/CourseCard';
import PageMeta from '@/components/common/PageMeta';
import Hero from '@/components/home/Hero';
import dynamic from 'next/dynamic';
import { generateSlug } from '@/utils/slug';

// Dynamic imports for performance
const StatsSection = dynamic(() => import('@/components/home/StatsSection'), {
  ssr: false,
  loading: () => <div className="h-20 bg-muted/20 animate-pulse rounded-3xl" />
});
const FeaturesSection = dynamic(() => import('@/components/home/FeaturesSection'), {
  ssr: false,
  loading: () => <div className="h-80 bg-muted/20 animate-pulse rounded-3xl" />
});
const TrendingSection = dynamic(() => import('@/components/home/TrendingSection'), {
  loading: () => <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"><Skeleton className="h-80 rounded-3xl" /><Skeleton className="h-80 rounded-3xl" /></div>
});
const InternshipSection = dynamic(() => import('@/components/home/InternshipSection'), {
  ssr: false,
  loading: () => <div className="h-80 bg-muted/20 animate-pulse rounded-3xl" />
});
const LatestArrivalsSection = dynamic(() => import('@/components/home/LatestArrivalsSection'), {
  loading: () => <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"><Skeleton className="h-80 rounded-3xl" /><Skeleton className="h-80 rounded-3xl" /></div>
});
const CertificateSection = dynamic(() => import('@/components/home/CertificateSection'), {
  loading: () => <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"><Skeleton className="h-80 rounded-3xl" /></div>
});
const CategoryRibbon = dynamic(() => import('@/components/home/CategoryRibbon'), {
  loading: () => <div className="h-40 bg-muted/20 animate-pulse rounded-3xl" />
});
const LatestArticlesSection = dynamic(() => import('@/components/home/LatestArticlesSection'), {
  loading: () => <div className="grid grid-cols-1 md:grid-cols-2 gap-8"><Skeleton className="h-48 rounded-3xl" /><Skeleton className="h-48 rounded-3xl" /></div>
});
const NewsletterSection = dynamic(() => import('@/components/home/NewsletterSection'), {
  loading: () => <div className="h-80 bg-slate-900 animate-pulse rounded-3xl" />
});


export default function Home() {
  const { profile } = useAuth();
  const navigate = useRouter();
  const [recentPDFs, setRecentPDFs] = useState<PDF[]>([]);
  const [continueWatching, setContinueWatching] = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [platformStats, setPlatformStats] = useState<{ total_users: number, total_courses: number, avatars: { url: string, name: string }[] } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isArticlesLoading, setIsArticlesLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPlaylists, setFilteredPlaylists] = useState<Playlist[]>([]);

  useEffect(() => {
    loadData();
    loadArticles();
  }, [profile]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPlaylists(playlists);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = playlists.filter(playlist =>
        playlist.title.toLowerCase().includes(query) ||
        playlist.description?.toLowerCase().includes(query)
      );
      setFilteredPlaylists(filtered);
    }
  }, [searchQuery, playlists]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [pdfs, playlistsData, subjectsData] = await Promise.all([
        getRecentPDFs(4),
        getPlaylists(),
        getSubjects()
      ]);
      setRecentPDFs(pdfs || []);
      setPlaylists(playlistsData || []);
      setFilteredPlaylists(playlistsData || []);
      setSubjects(subjectsData || []);

      // Fetch platform stats separately to avoid breaking the core content loading
      try {
        const stats = await getPlatformStats();
        setPlatformStats(stats);
      } catch (err) {
        console.warn('Failed to load platform stats:', err);
      }

      if (profile) {
        const progressData = await getUserProgress(profile.id);
        setContinueWatching(progressData || []);
      }
    } catch (error) {
      console.error("Failed to load home data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadArticles = async () => {
    setIsArticlesLoading(true);
    try {
      const data = await getArticles();
      setArticles(data || []);
    } catch (error) {
      console.error("Failed to load articles", error);
    } finally {
      setIsArticlesLoading(false);
    }
  };

  const trendingCourses = filteredPlaylists.slice(0, 4);
  const latestArrivals = filteredPlaylists.slice().reverse().slice(0, 4);
  const mostViewed = filteredPlaylists.filter(p => (p.video_count || 0) > 5).slice(0, 4);

  return (
    <div className="space-y-12 md:space-y-16 pb-20">
      <PageMeta
        title="Home"
        description="Welcome to HexaCore Classes. Your ultimate destination for technology, ethical hacking, and professional education. Explore our curated courses and expert articles."
        keywords="HexaCore Classes, home, technology education, ethical hacking, online learning"
      />

      {/* 1. Hero Section */}
      <Hero
        platformStats={platformStats}
        onGetStarted={() => navigate.push('/courses')}
      />

      {/* 2. Platform Stats */}
      <StatsSection platformStats={platformStats} />

      {searchQuery ? (
        <section className="space-y-8 min-h-[400px]">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Search className="text-primary" />
              Showing results for "{searchQuery}"
            </h2>
            <Button variant="ghost" onClick={() => setSearchQuery('')}>Clear search</Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredPlaylists.map(playlist => (
              <CourseCard
                key={playlist.id}
                playlist={playlist}
                subject={subjects.find(s => s.id === playlist.subject_id)}
                isEnrolled={continueWatching.some(p => p.playlist_id === playlist.id)}
              />
            ))}
          </div>
        </section>
      ) : (
        <div className="space-y-12 md:space-y-16">
          {/* 3. Why HexaCore — Features */}
          <FeaturesSection />

          {/* 4. Trending Courses */}
          <TrendingSection
            isLoading={isLoading}
            courses={trendingCourses}
            subjects={subjects}
            enrolledPlaylists={continueWatching}
            onExploreAll={() => navigate.push('/courses')}
          />

          {/* 5. Internships */}
          <InternshipSection />

          {/* 6. Certification Programs */}
          <CertificateSection
            isLoading={isLoading}
            courses={playlists}
            subjects={subjects}
            enrolledPlaylists={continueWatching}
            onExploreAll={() => navigate.push('/courses?certificate=true')}
          />

          {/* 7. Latest Arrivals */}
          <LatestArrivalsSection
            isLoading={isLoading}
            courses={latestArrivals}
            subjects={subjects}
            enrolledPlaylists={continueWatching}
            onViewNew={() => navigate.push('/courses')}
          />



          {/* 9. Latest Articles */}
          <LatestArticlesSection
            isLoading={isArticlesLoading}
            articles={articles}
            onArticleClick={(article) => navigate.push(`/articles/${generateSlug(article.title)}-${article.id}`)}
            onVisitBlog={() => navigate.push('/articles')}
          />

          {/* 10. Join HexaCore CTA */}
          <NewsletterSection />
        </div>
      )}
    </div>
  );
}
