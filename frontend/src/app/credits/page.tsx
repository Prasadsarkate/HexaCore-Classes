"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Youtube, BookOpen, GraduationCap, Heart, Star, Layout } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { useRouter } from 'next/navigation';
import { getCredits } from '@/services/api';
import type { Credit } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';

const Credits: React.FC = () => {
  const router = useRouter();
  const [partners, setPartners] = useState<Credit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCredits();
  }, []);

  const loadCredits = async () => {
    try {
      const data = await getCredits();
      setPartners(data);
    } catch (error) {
      console.error("Failed to load credits", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTheme = (type: string, defaultTheme?: string) => {
    switch (type) {
      case 'youtube': return 'from-red-600 to-red-700'; // YouTube Red
      case 'website': return 'from-teal-600 to-emerald-600'; // Website Teal/Green
      case 'college': return 'from-blue-600 to-indigo-700'; // College Blue
      default: return defaultTheme || 'from-slate-600 to-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 pb-20 font-sans antialiased">

      {/* Hero Section */}
      <div className="relative overflow-hidden pt-24 pb-16">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="container relative mx-auto px-4 text-center space-y-6 max-w-5xl">
          <Badge className="mb-6 bg-slate-900 border border-slate-800 text-slate-300 px-4 py-1.5 backdrop-blur-md rounded-full gap-2">
            <Heart className="w-4 h-4 text-red-400 fill-red-400" />
            Made with Gratitude
          </Badge>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-white drop-shadow-lg">
            Our Content <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-primary">Partners</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed">
            HexaCore Classes stands on the shoulders of giants. We proudly acknowledge the creators whose world-class content powers our platform.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="container mx-auto px-4 max-w-7xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">

          {isLoading ? (
            // Loading Skeletons
            [1, 2, 3].map((i) => (
              <Card key={i} className="h-80 border border-slate-800 shadow-xl bg-slate-900/50 backdrop-blur-sm rounded-[2rem] overflow-hidden">
                <div className="h-24 bg-slate-800/50 animate-pulse" />
                <CardContent className="pt-12 space-y-4 px-8">
                  <Skeleton className="h-4 w-3/4 bg-slate-800" />
                  <Skeleton className="h-4 w-full bg-slate-800" />
                  <Skeleton className="h-10 w-full mt-6 bg-slate-800" />
                </CardContent>
              </Card>
            ))
          ) : (
            partners.map((partner, idx) => (
              <Card
                key={partner.id}
                className="group overflow-hidden border border-slate-800 shadow-xl bg-slate-900/50 backdrop-blur-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 rounded-[2rem]"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className={`h-28 bg-gradient-to-r ${getTheme(partner.type, partner.color_theme)} relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
                  <div className="absolute top-4 right-4">
                    {partner.badge_text && (
                      <Badge className="bg-slate-950/40 backdrop-blur-md border border-white/10 text-white shadow-sm font-medium px-3 py-1 text-xs">
                        {partner.badge_text}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="relative px-8 -mt-14 mb-4 flex justify-between items-end">
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-slate-950 shadow-xl bg-slate-900 relative z-10 group-hover:scale-105 transition-transform duration-500">
                    <img
                      src={partner.logo_url}
                      alt={partner.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + partner.name + '&background=1e293b&color=ffffff' }}
                    />
                  </div>
                  <div className="mb-2">
                    {partner.type === 'youtube' ? (
                      <div className="bg-red-500/10 p-2.5 rounded-xl text-red-500">
                        <Youtube size={22} />
                      </div>
                    ) : partner.type === 'college' ? (
                      <div className="bg-blue-500/10 p-2.5 rounded-xl text-blue-500">
                        <GraduationCap size={22} />
                      </div>
                    ) : (
                      <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-500">
                        <Layout size={22} />
                      </div>
                    )}
                  </div>
                </div>

                <CardHeader className="pt-0 pb-3 px-8">
                  <CardTitle className="text-2xl font-bold flex items-center gap-2 text-white line-clamp-1">
                    {partner.name}
                  </CardTitle>
                  <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mt-1">
                    {partner.type === 'youtube' ? 'Educational Channel' : partner.type === 'college' ? 'University Course' : 'Web Platform'}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6 px-8 pb-8">
                  <p className="text-slate-400 leading-relaxed text-sm line-clamp-2 min-h-[40px]">
                    {partner.description}
                  </p>

                  <div className="flex items-center justify-between p-4 bg-slate-950/50 rounded-xl border border-slate-800">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Contribution</div>
                    <div className="flex items-center gap-2 font-bold text-white bg-slate-800 px-3 py-1.5 rounded-lg shadow-sm text-sm">
                      <BookOpen className="w-4 h-4 text-primary" />
                      {partner.course_count} Playlists
                    </div>
                  </div>

                  <Button
                    className={`w-full group-hover:shadow-lg transition-all duration-300 bg-gradient-to-r ${getTheme(partner.type, partner.color_theme)} text-white border-0 h-12 rounded-xl text-sm font-bold`}
                    onClick={() => window.open(partner.link_url, '_blank')}
                  >
                    <span className="flex items-center gap-2">
                      {partner.type === 'youtube' ? 'Subscribe Channel' : 'Visit Website'}
                      <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Button>
                </CardContent>
              </Card>
            ))
          )}

          {/* Join Us Card */}
          <Card className="group border-dashed border-2 border-slate-800 bg-slate-900/20 backdrop-blur-sm flex flex-col items-center justify-center p-10 text-center hover:bg-slate-900/50 transition-colors rounded-[2rem] h-full">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-xl">
              <Star className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Are you a Creator?</h3>
            <p className="text-sm text-slate-500 mb-8 max-w-xs leading-relaxed">
              We are always looking for high-quality educational content to help our students.
            </p>
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl border-slate-700 hover:bg-slate-800 text-white font-bold bg-transparent"
              onClick={() => router.push('/contact?subject=Creator%20Partnership%20Inquiry')}
            >
              Partner With Us
            </Button>
          </Card>

        </div>
      </div>
    </div>
  );
};

export default Credits;
