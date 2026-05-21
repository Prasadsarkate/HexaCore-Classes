"use client";

import CourseCatalogClient from '@/components/course/CourseCatalogClient';
import { Badge } from '@/components/ui/badge';
import { Sparkles } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-slate-50/50">
      <PageMeta 
        title="Course Catalog"
        description="Explore our extensive library of technology courses, from web development to cyber security. Start learning at your own pace with HexaCore Classes."
        keywords="course library, free tech courses, learn web development, online tech education"
      />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
        {/* Header Section - Kept on server for pre-rendering */}
        <header className="relative rounded-[2rem] bg-slate-900 border border-slate-800 py-10 px-8 sm:px-12 overflow-hidden text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl text-center md:text-left">
              <div className="flex justify-center md:justify-start">
                <Badge className="bg-violet-500/20 text-violet-400 border border-violet-500/30 font-black uppercase tracking-widest text-[10px] px-3 py-0.5">
                  <Sparkles size={12} className="mr-2" /> HexaCore Catalog
                </Badge>
              </div>
              <h1 className="text-3xl md:text-5xl font-black tracking-tighter">
                Master New <span className="text-violet-400 italic">Skills</span> Today
              </h1>
              <p className="text-slate-400 max-w-xl text-sm md:text-base font-medium">
                Explore our library of expert-led courses designed for the next generation of developers and tech enthusiasts.
              </p>
            </div>
          </div>
        </header>

        <CourseCatalogClient
          initialSubjects={[]}
          initialPlaylists={[]}
        />
      </div>
    </div>
  );
}
