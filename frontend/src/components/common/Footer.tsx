"use client";
import Link from "next/link";
import { BookOpen, MapPin, ArrowRight, Youtube, Linkedin, Instagram, Globe, Mail, ShieldCheck, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { toast } from 'sonner';

export default function Footer() {
    const currentYear = new Date().getFullYear();
    const [email, setEmail] = useState('');

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        toast.success("Subscribed successfully! We'll keep you updated.");
        setEmail('');
    };

    return (
        <footer className="bg-slate-950 text-slate-400 pt-8 md:pt-14 pb-6 border-t border-slate-800/50 mt-auto">
            <div className="w-full max-w-7xl mx-auto px-4 md:px-6">
                {/* Top Section: Navigation Links & Branding */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 mb-10">
                    {/* Brand & Contact */}
                    <div className="lg:col-span-4 flex flex-col gap-3 md:gap-4">
                        <Link href="/" className="flex items-center gap-3" aria-label="HexaCore Classes Home">
                            <div className="bg-gradient-to-br from-primary to-accent p-2.5 rounded-xl shadow-lg shadow-primary/20" aria-hidden="true">
                                <BookOpen className="text-white w-6 h-6" />
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
                                    HexaCore
                                </span>
                                <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">
                                    Classes
                                </span>
                            </div>
                        </Link>
                        <p className="text-sm text-slate-500 leading-relaxed pr-4">
                            Premium courses, internships, project support & doubt resolution — everything you need to launch your tech career.
                        </p>
                        <div className="flex flex-col gap-2 text-[13px] mt-1 text-slate-400">
                            <div className="flex items-center gap-3">
                                <MapPin size={16} className="text-slate-500 shrink-0" />
                                <span>Pune, Maharashtra, India</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail size={16} className="text-slate-500 shrink-0" />
                                <span>support@hexacoreclasses.in</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail size={16} className="text-slate-500 shrink-0" />
                                <span>help@hexacoreclasses.in</span>
                            </div>
                        </div>
                    </div>

                    {/* Links Columns */}
                    <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                        <div className="space-y-4">
                            <h4 className="text-white text-xs font-bold uppercase tracking-widest pl-2 border-l-2 border-primary">Platform</h4>
                            <ul className="flex flex-col gap-3 text-[13px] font-medium">
                                <li><Link href="/courses" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Courses</Link></li>
                                <li><Link href="/courses?type=internship" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Internships</Link></li>
                                <li><Link href="/practice" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Mock Tests</Link></li>
                                <li><Link href="/articles" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Notes & Articles</Link></li>
                                <li><Link href="/community" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Community</Link></li>
                            </ul>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white text-xs font-bold uppercase tracking-widest pl-2 border-l-2 border-primary">Company</h4>
                            <ul className="flex flex-col gap-3 text-[13px] font-medium">
                                <li><Link href="/about" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">About Us</Link></li>
                                <li><Link href="/credits" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Partners</Link></li>
                                <li><Link href="/contact" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Contact Us</Link></li>
                                <li><Link href="/sitemap" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Sitemap</Link></li>
                            </ul>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white text-xs font-bold uppercase tracking-widest pl-2 border-l-2 border-primary">Support</h4>
                            <ul className="flex flex-col gap-3 text-[13px] font-medium">
                                <li><Link href="/faqs" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">FAQs</Link></li>
                                <li><Link href="/contact" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Help Center</Link></li>
                                <li><Link href="/verify" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Verify Certificate</Link></li>
                                <li><Link href="/about-certificates" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">About Certificates</Link></li>
                            </ul>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-white text-xs font-bold uppercase tracking-widest pl-2 border-l-2 border-primary">Legal</h4>
                            <ul className="flex flex-col gap-3 text-[13px] font-medium">
                                <li><Link href="/privacy" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Privacy Policy</Link></li>
                                <li><Link href="/terms" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Terms & Conditions</Link></li>
                                <li><Link href="/refunds" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Refund Policy</Link></li>
                                <li><Link href="/shipping" className="hover:text-primary hover:translate-x-1 inline-block transition-transform">Shipping & Delivery</Link></li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Newsletter & Socials Bar */}
                <div className="py-6 border-y border-slate-900 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="w-full md:max-w-md">
                        <h4 className="text-white font-bold mb-1 flex items-center gap-2">
                            <span>Stay updated with new courses & internships</span>
                        </h4>
                        <p className="text-xs text-slate-500 mb-3">Subscribe for the latest courses, internship openings, and platform updates.</p>
                        <form onSubmit={handleSubscribe} className="flex gap-3 relative">
                             <Input
                                type="email"
                                placeholder="Enter your email address..."
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="bg-slate-900 border-slate-800 focus-visible:ring-primary pl-4 py-5 rounded-xl w-full text-slate-200"
                                aria-label="Email address for newsletter subscription"
                                required
                            />
                            <Button type="submit" className="absolute right-1 top-1 bottom-1 rounded-lg px-6 gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                                Subscribe <ArrowRight size={16} />
                            </Button>
                        </form>
                    </div>

                    <div className="flex flex-col items-center md:items-end gap-3">
                        <p className="text-xs font-bold text-white uppercase tracking-widest">Connect with us</p>
                        <div className="flex items-center gap-3">
                            <a href="https://www.youtube.com/@HexaCoreClasses" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube" className="hover:text-white hover:-translate-y-1 transition-all p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-red-500 hover:bg-red-500/10 text-slate-400 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                                <Youtube size={20} />
                            </a>
                            <a href="https://www.linkedin.com/in/prasadsarkate" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="hover:text-white hover:-translate-y-1 transition-all p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 hover:bg-blue-500/10 text-slate-400 hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                                <Linkedin size={20} />
                            </a>
                            <a href="https://www.instagram.com/hexacoreclasses/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="hover:text-white hover:-translate-y-1 transition-all p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-pink-500 hover:bg-pink-500/10 text-slate-400 hover:shadow-[0_0_15px_rgba(236,72,153,0.2)]">
                                <Instagram size={20} />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Trust Badges */}
                <div className="py-5 flex flex-wrap items-center justify-center gap-4 md:gap-8">
                    <span className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                        <ShieldCheck size={14} className="text-emerald-500" /> SSL Secured
                    </span>
                    <span className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                        <Award size={14} className="text-blue-500" /> Verified Certificates
                    </span>
                    <span className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                        <ShieldCheck size={14} className="text-violet-500" /> Safe Payments
                    </span>
                </div>

                {/* Bottom Bar */}
                <div className="pt-4 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-medium text-slate-600">
                    <p>© {currentYear} HexaCore Classes. Building India's future tech workforce.</p>
                    <div className="flex items-center gap-6">
                        <span className="flex items-center gap-1.5"><Globe size={14} className="text-slate-600" /> English (US)</span>
                        <Link href="/privacy" className="hover:text-slate-400 transition-colors">Security</Link>
                        <Link href="/sitemap" className="hover:text-slate-400 transition-colors">Sitemap</Link>
                        <Link href="/terms" className="hover:text-slate-400 transition-colors">Accessibility</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
