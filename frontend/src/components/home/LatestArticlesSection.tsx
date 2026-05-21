"use client";

import { useState, useEffect, useCallback } from 'react';
import { Clock, User, ChevronRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAssetUrl } from '@/services/api';
import type { Article } from '@/types/types';

interface ArticleProps {
  isLoading: boolean;
  articles: Article[];
  onArticleClick: (article: Article) => void;
  onVisitBlog: () => void;
}

export default function LatestArticlesSection({ isLoading, articles, onArticleClick, onVisitBlog }: ArticleProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const displayArticles = articles.slice(0, 4); // Show up to 4 articles

  const nextSlide = useCallback(() => {
    if (displayArticles.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % displayArticles.length);
    }
  }, [displayArticles.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000); // Auto slide every 5 seconds
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <section className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4 md:px-0">
        <div className="space-y-2">
          <h2 className="text-3xl font-black tracking-tighter text-slate-900">Latest <span className="text-primary">Articles</span> & Insights</h2>
          <p className="text-slate-500 font-medium">Industry news, technical tutorials, and career advice.</p>
        </div>
        <Button onClick={onVisitBlog} className="h-12 px-8 rounded-2xl bg-slate-900 hover:bg-primary font-bold shadow-lg shadow-slate-200 transition-all">Visit Blog</Button>
      </div>

      {/* Desktop Grid (Hidden on Mobile) */}
      <div className="hidden md:grid grid-cols-2 gap-8">
        {isLoading ? (
          [1, 2].map(i => (
            <Card key={i} className="group overflow-hidden border-0 shadow-sm bg-white rounded-[2.5rem] flex flex-col sm:flex-row items-center gap-6 p-4">
              <Skeleton className="w-full sm:w-48 h-48 rounded-[2rem] shrink-0" />
              <div className="p-4 space-y-4 flex-1 w-full">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-4 w-32" />
              </div>
            </Card>
          ))
        ) : displayArticles.length > 0 ? (
          displayArticles.slice(0, 2).map((article) => (
            <ArticleCard key={article.id} article={article} onClick={() => onArticleClick(article)} />
          ))
        ) : (
          <EmptyState />
        )}
      </div>

      {/* Mobile Slider (Hidden on Desktop) */}
      <div className="md:hidden relative px-4 overflow-hidden">
        {isLoading ? (
          <Card className="group overflow-hidden border-0 shadow-sm bg-white rounded-[2.5rem] flex flex-col items-center gap-6 p-4">
            <Skeleton className="w-full h-48 rounded-[2rem] shrink-0" />
            <div className="p-4 space-y-4 flex-1 w-full text-center">
              <div className="flex justify-center gap-3">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-4 w-32 mx-auto" />
            </div>
          </Card>
        ) : displayArticles.length > 0 ? (
          <div className="relative">
            <div className="overflow-hidden">
              <motion.div
                className="flex"
                animate={{ x: `-${currentIndex * 100}%` }}
                transition={{ type: "spring", damping: 25, stiffness: 120 }}
              >
                {displayArticles.map((article) => (
                  <div key={article.id} className="min-w-full px-2">
                    <ArticleCard article={article} onClick={() => onArticleClick(article)} isMobile />
                  </div>
                ))}
              </motion.div>
            </div>
            
            {/* Pagination Dots */}
            <div className="flex justify-center gap-2 mt-6">
              {displayArticles.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentIndex === i ? 'w-6 bg-primary' : 'w-2 bg-slate-200'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  );
}

function ArticleCard({ article, onClick, isMobile = false }: { article: Article, onClick: () => void, isMobile?: boolean }) {
  return (
    <Card 
      className={`group overflow-hidden border-0 shadow-sm hover:shadow-2xl transition-all duration-500 cursor-pointer bg-white rounded-[2.5rem] flex flex-col ${isMobile ? '' : 'sm:flex-row'} items-center gap-6 p-4`} 
      onClick={onClick}
    >
      <div className={`${isMobile ? 'w-full h-56' : 'w-full sm:w-48 h-48'} rounded-[2rem] overflow-hidden shrink-0 border border-slate-100 bg-slate-50 flex items-center justify-center p-2`}>
        <img 
          src={getAssetUrl(article.thumbnail_url)} 
          alt={article.title} 
          referrerPolicy="no-referrer" 
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700" 
          loading="lazy" 
        />
      </div>
      <div className={`p-4 space-y-4 flex-1 ${isMobile ? 'text-center' : ''}`}>
        <div className={`flex items-center gap-3 ${isMobile ? 'justify-center' : ''}`}>
          <Badge className="bg-primary/10 text-primary border-0 h-6 px-3 text-[10px] font-black uppercase tracking-widest">{article.category}</Badge>
          <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest"><Clock size={12} /> {article.read_time}</span>
        </div>
        <h3 className="text-xl font-black text-slate-900 leading-tight group-hover:text-primary transition-colors line-clamp-2">{article.title}</h3>

        <div className={`flex items-center justify-between pt-2 ${isMobile ? 'flex-col gap-4' : ''}`}>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-100 border border-white overflow-hidden shadow-sm flex items-center justify-center">
              {article.author?.avatar_url ? (
                <img
                  src={getAssetUrl(article.author.avatar_url)}
                  alt={article.author?.full_name || "Author"}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={12} className="text-slate-400" />
              )}
            </div>
            <span className="text-[10px] font-bold text-slate-500">{article.author?.full_name || "HexaCore"}</span>
          </div>
          <Button variant="link" className="p-0 h-auto text-primary font-black uppercase tracking-widest text-[10px] items-center gap-2 group/btn">
            Read <ChevronRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="col-span-full py-12 px-6 text-center bg-slate-50/50 rounded-[2.5rem] border border-dashed border-slate-200 w-full">
      <p className="text-slate-400 font-bold italic">No articles published yet. Check back soon!</p>
    </div>
  );
}
