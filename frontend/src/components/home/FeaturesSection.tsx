"use client";

import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, FolderGit2, HelpCircle, ClipboardCheck, Award } from 'lucide-react';

const features = [
  {
    icon: GraduationCap,
    title: 'Expert-Led Courses',
    description: 'Premium paid & free courses designed by industry professionals with real-world projects.',
    gradient: 'from-blue-500 to-indigo-600',
    bg: 'bg-blue-50',
  },
  {
    icon: Briefcase,
    title: 'Internships',
    description: 'Get real work experience with internships. Course students get exclusive discounts!',
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50',
  },
  {
    icon: FolderGit2,
    title: 'Project Support',
    description: 'Build real portfolio projects with mentor guidance, code reviews, and deployment help.',
    gradient: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50',
  },
  {
    icon: HelpCircle,
    title: '24/7 Doubt Resolution',
    description: 'Get your questions answered anytime by experts and a supportive community.',
    gradient: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50',
  },
  {
    icon: ClipboardCheck,
    title: 'Mock Tests & Assessments',
    description: 'Track your progress with topic-wise tests, quizzes, and performance analytics.',
    gradient: 'from-rose-500 to-pink-600',
    bg: 'bg-rose-50',
  },
  {
    icon: Award,
    title: 'Verifiable Certificates',
    description: 'Earn industry-recognized certificates that you can share on LinkedIn and your resume.',
    gradient: 'from-cyan-500 to-sky-600',
    bg: 'bg-cyan-50',
  },
];

export default function FeaturesSection() {
  return (
    <section className="py-4 space-y-8">
      {/* Section Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-bold uppercase tracking-wider">
          Why HexaCore?
        </div>
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
          Everything You Need to{' '}
          <span className="gradient-text">Succeed</span>
        </h2>
        <p className="text-muted-foreground font-medium text-sm md:text-base">
          From learning to earning — we've got your entire tech career covered.
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <div className="group relative p-6 rounded-3xl bg-card border border-border/50 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1 h-full">
              {/* Background glow on hover */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/3 to-accent/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="relative z-10 space-y-4">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                  <feature.icon className="text-white w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
