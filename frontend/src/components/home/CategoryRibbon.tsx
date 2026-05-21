"use client";

import { Badge } from '@/components/ui/badge';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Subject } from '@/types/types';

interface CategoryProps {
  subjects: Subject[];
  onCategoryClick: (name: string) => void;
}

export default function CategoryRibbon({ subjects, onCategoryClick }: CategoryProps) {
  const scrollCategories = (direction: 'left' | 'right') => {
    const el = document.getElementById('category-slider-track');
    if (el) {
      const { clientWidth } = el;
      el.scrollBy({ left: direction === 'left' ? -clientWidth / 1.1 : clientWidth / 1.1, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-6 bg-muted/20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-8 rounded-3xl border border-border/30 relative">
      <div className="max-w-7xl mx-auto space-y-5 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-2 md:px-0">
          <div className="flex items-center gap-3">
            <Badge className="bg-primary/10 text-primary border border-primary/15 font-bold px-3 py-0.5 rounded-full shadow-sm uppercase tracking-widest text-[9px]">
              Curated
            </Badge>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">Explore by <span className="gradient-text">Category</span></h2>
          </div>
        </div>

        <style>{`
          ${subjects.map(s => `
            .subject-card-${s.id.toString().replace(/[^a-z0-9]/gi, '')} {
              --subject-color: ${s.color};
            }
          `).join('')}
        `}</style>
        
        <div className="relative group/slider">
          <div 
            id="category-slider-track"
            className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-smooth pb-3 px-1"
          >
            {subjects.map((subject) => (
              <div key={subject.id} className="w-[75%] sm:w-[calc(50%-0.5rem)] md:w-[calc(33.333%-0.75rem)] lg:w-[calc(25%-0.75rem)] flex-shrink-0 snap-start">
                <CategoryCard subject={subject} onClick={() => onCategoryClick(subject.name)} />
              </div>
            ))}
          </div>

          {subjects.length > 4 && (
             <>
                <button 
                  onClick={() => scrollCategories('left')}
                  aria-label="Scroll left"
                  className="absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-card rounded-full shadow-lg border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:scale-110 transition-all z-20 opacity-0 group-hover/slider:opacity-100"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={() => scrollCategories('right')}
                  aria-label="Scroll right"
                  className="absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-card rounded-full shadow-lg border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:scale-110 transition-all z-20 opacity-0 group-hover/slider:opacity-100"
                >
                  <ChevronRight size={20} />
                </button>
             </>
          )}
        </div>
      </div>
    </section>
  );
}

function CategoryCard({ subject, onClick }: { subject: Subject, onClick: () => void }) {
  return (
    <button
      className={`group relative p-4 bg-card backdrop-blur-xl rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 hover:-translate-y-0.5 text-left flex items-center gap-3 overflow-hidden subject-card-${subject.id.toString().replace(/[^a-z0-9]/gi, '')} w-full`}
      onClick={onClick}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl transition-all duration-500 group-hover:scale-110 shadow-sm relative z-10 shrink-0 bg-[var(--subject-color)]/10 text-[var(--subject-color)]"
      >
        {subject.icon}
      </div>

      <div className="min-w-0">
        <h3 className="font-bold text-foreground text-sm tracking-tight leading-tight group-hover:text-primary transition-colors truncate">
          {subject.name}
        </h3>
        <div className="flex items-center gap-1 text-primary/60 font-bold text-[9px] uppercase tracking-widest translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          View Track <ArrowRight size={9} />
        </div>
      </div>

      <div
        className="absolute top-0 right-0 w-10 h-10 opacity-5 group-hover:opacity-20 bg-gradient-to-bl from-[var(--subject-color)] to-transparent"
      />
    </button>
  );
}
