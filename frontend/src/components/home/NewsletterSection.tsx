"use client";

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Briefcase, GraduationCap, HelpCircle, FolderGit2, ArrowRight } from 'lucide-react';

const benefits = [
  { icon: GraduationCap, label: 'Premium Courses' },
  { icon: Briefcase, label: 'Internships' },
  { icon: FolderGit2, label: 'Project Support' },
  { icon: HelpCircle, label: 'Doubt Resolution' },
];

export default function NewsletterSection() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-6 sm:p-8 lg:p-12 text-white shadow-2xl">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 opacity-60" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* Left content */}
        <div className="text-center lg:text-left space-y-4 max-w-xl">
          <div className="flex items-center justify-center lg:justify-start gap-2 text-primary font-bold text-[10px] uppercase tracking-[0.2em]">
            <div className="w-8 h-px bg-primary/40" />
            Join the HexaCore Community
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Ready to transform{' '}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">your career?</span>
          </h2>
          <p className="text-slate-400 font-medium text-sm sm:text-base">
            Join thousands of students building their future with courses, internships, and mentorship.
          </p>

          {/* Benefits */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
            {benefits.map((b) => (
              <span key={b.label} className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-white/5 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                <b.icon size={12} className="text-primary" />
                {b.label}
              </span>
            ))}
          </div>
        </div>

        {/* Right form */}
        <div className="w-full lg:max-w-[440px] bg-white/5 backdrop-blur-xl p-2 rounded-3xl border border-white/10 shadow-2xl">
          <form className="flex flex-col sm:flex-row gap-2" onSubmit={(e) => e.preventDefault()}>
            <Input
              className="h-14 bg-transparent border-0 text-white placeholder:text-slate-500 px-6 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm sm:text-base"
              placeholder="your@email.com"
            />
            <Button size="lg" className="h-14 px-8 rounded-2xl font-bold shadow-lg shadow-primary/20 bg-gradient-to-r from-primary to-accent hover:scale-[1.02] transition-all whitespace-nowrap">
              Get Started <ArrowRight size={16} className="ml-2" />
            </Button>
          </form>
        </div>
      </div>

      {/* Bottom info */}
      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 opacity-50">
        <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" /> Students active now
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Trusted by students across India</span>
        <div className="hidden lg:block flex-1 h-px bg-white/5" />
      </div>
    </section>
  );
}
