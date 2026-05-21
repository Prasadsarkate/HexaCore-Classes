"use client";

import { motion } from 'framer-motion';
import { Briefcase, CalendarDays, Users, Award, FileText, ChevronRight, Clock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

import { useState, useEffect } from 'react';
import { getPublicInternships, Internship } from '@/services/api';

export default function InternshipSection() {
  const [internships, setInternships] = useState<Internship[]>([]);

  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const data = await getPublicInternships();
        // Show max 3 active internships on the home page
        setInternships(data.filter(i => i.is_active).slice(0, 3));
      } catch (error) {
        console.error("Failed to load internships", error);
      }
    };
    fetchInternships();
  }, []);

  if (internships.length === 0) return null;

  const getGradient = (index: number) => {
    const gradients = [
        'from-blue-500 to-indigo-600',
        'from-emerald-500 to-teal-600',
        'from-violet-500 to-purple-600',
        'from-orange-500 to-red-600',
        'from-cyan-500 to-blue-600',
        'from-rose-500 to-pink-600'
    ];
    return gradients[index % gradients.length];
  };

  return (
    <section className="py-4 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 text-xs font-bold uppercase tracking-wider">
            <Briefcase size={12} />
            Internships
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
            Build Your Career with{' '}
            <span className="gradient-text-warm">Real Experience</span>
          </h2>
          <p className="text-muted-foreground font-medium max-w-xl">
            Apply for internships. Course students get exclusive discounts on internship fees!
          </p>
        </div>
        <Link href="/internships">
          <Button variant="outline" className="font-bold rounded-xl border-2 border-primary/20 hover:border-primary/40 group">
            View All Internships
            <ChevronRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>

      {/* Discount Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-rose-500/10 border border-amber-500/15 p-4 md:p-6">
        <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shrink-0">
            <Award className="text-white w-6 h-6" />
          </div>
          <div>
            <p className="font-bold text-foreground text-center sm:text-left">
              🎉 Course Discount Available!
            </p>
            <p className="text-sm text-muted-foreground text-center sm:text-left">
              Enrolled in a HexaCore course? Get up to <span className="font-bold text-amber-600">30% off</span> on related internship programs.
            </p>
          </div>
        </div>
      </div>

      {/* Internship Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {internships.map((internship, i) => (
          <motion.div
            key={internship.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <Card className="group relative overflow-hidden border border-border/50 hover:border-primary/20 rounded-3xl hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1 h-full">
              {/* Top gradient strip */}
              <div className={`h-1.5 bg-gradient-to-r ${getGradient(i)}`} />

              <div className="p-5 space-y-4">
                {/* Status + Duration */}
                <div className="flex items-center justify-between">
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-bold text-[10px] uppercase tracking-wider px-2.5">
                    {internship.status === 'OPEN' ? '● Open' : internship.status}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <Clock size={12} />
                    {internship.duration_weeks} weeks
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-tight">
                  {internship.title}
                </h3>

                {/* Skills */}
                <div className="flex flex-wrap gap-1.5">
                  {(internship.skills?.split(',') || []).map(s => s.trim()).slice(0, 3).map(skill => (
                    <span key={skill} className="px-2.5 py-1 rounded-lg bg-muted/50 text-[11px] font-semibold text-muted-foreground">
                      {skill}
                    </span>
                  ))}
                  {(internship.skills?.split(',') || []).length > 3 && (
                    <span className="px-2.5 py-1 rounded-lg bg-muted/50 text-[11px] font-semibold text-muted-foreground">
                      +{(internship.skills?.split(',') || []).length - 3} more
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1"><Users size={11} /> {internship.current_participants}/{internship.max_participants} enrolled</span>
                    <span>{Math.round((internship.current_participants / internship.max_participants) * 100)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden relative">
                    <style>{`.progress-${internship.id} { width: ${(internship.current_participants / internship.max_participants) * 100}%; }`}</style>
                    <div className={`h-full rounded-full bg-gradient-to-r ${getGradient(i)} transition-all duration-500 progress-${internship.id}`} />
                  </div>
                </div>

                {/* Benefits badges */}
                <div className="flex items-center gap-2 pt-1">
                  {internship.certificate_enabled && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <Award size={10} /> Certificate
                    </span>
                  )}
                  {internship.offer_letter_enabled && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                      <FileText size={10} /> Offer Letter
                    </span>
                  )}
                </div>

                {/* CTA */}
                <Button className="w-full h-11 rounded-xl font-bold bg-primary/10 text-primary hover:bg-primary hover:text-white border-0 transition-all group-hover:shadow-lg group-hover:shadow-primary/15">
                  Apply Now
                  <ArrowRight size={14} className="ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
