"use client";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Menu, X, User, LogOut, BookOpen, Layout, Code,
    GraduationCap, Library, MessageSquare, Trophy, Newspaper,
    Video, Award, Settings, ShieldCheck, ChevronDown, Compass,
    Briefcase, FlaskConical, HelpCircle, Gift
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAssetUrl } from "@/services/api";
import Image from 'next/image';


export default function Navbar() {
    const { user, profile, signOut } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [searchQuery, setSearchQuery] = useState('');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Lock body scroll when mobile menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isMobileMenuOpen]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim().length > 1) {
            router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
            setIsMobileMenuOpen(false);
        }
    };

    const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin';
    const isSuperAdmin = profile?.role === 'super_admin';

    const navLinks = [
        { name: 'Courses', path: '/courses', icon: GraduationCap },
        { name: 'Internships', path: '/internships', icon: Briefcase },
        { name: 'Community', path: '/community', icon: MessageSquare },
        { name: 'About Us', path: '/about', icon: HelpCircle },
    ];

    const isActive = (path: string) => pathname === path || pathname?.startsWith(path + '/');

    return (
        <nav className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled
            ? 'bg-background/80 backdrop-blur-xl shadow-lg shadow-primary/[0.03] border-b border-border/50'
            : 'bg-background/95 backdrop-blur-lg border-b border-transparent'
            }`}>
            <div className="w-full max-w-7xl mx-auto px-4 md:px-6">
                <div className="flex justify-between h-16 md:h-[68px] items-center gap-3 md:gap-6">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 shrink-0 group" aria-label="HexaCore Classes Home">
                        <div className="relative bg-gradient-to-br from-primary to-accent p-2 rounded-xl shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300 group-hover:scale-105" aria-hidden="true">
                            <BookOpen className="text-white w-5 h-5" />
                        </div>
                        <div className="hidden sm:flex flex-col leading-none">
                            <span className="font-extrabold text-lg tracking-tight gradient-text">
                                HexaCore
                            </span>
                            <span className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase">
                                Classes
                            </span>
                        </div>
                    </Link>

                    {/* Center Nav — Desktop */}
                    <div className="hidden lg:flex items-center gap-1">
                        {navLinks.filter(link => !(user && link.name === 'About Us')).map((link) => (
                            <Link
                                key={link.path}
                                href={link.path}
                                className={`relative px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 ${isActive(link.path)
                                    ? 'text-primary bg-primary/8'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                    }`}
                            >
                                <link.icon className="w-4 h-4" />
                                {link.name}
                                {isActive(link.path) && (
                                    <motion.div
                                        layoutId="nav-indicator"
                                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full"
                                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                    />
                                )}
                            </Link>
                        ))}



                        {/* My Learning — only when logged in */}
                        {user && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="text-sm font-semibold gap-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl h-auto py-2 px-4">
                                        <BookOpen className="w-4 h-4" />
                                        My Learning
                                        <ChevronDown className="w-3 h-3 opacity-60" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-56 rounded-2xl p-2">
                                    <DropdownMenuItem onClick={() => router.push('/dashboard')} className="rounded-xl py-2.5 cursor-pointer">
                                        <Layout className="mr-3 h-4 w-4 text-primary" /> Student Dashboard
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => router.push('/certificate')} className="rounded-xl py-2.5 cursor-pointer">
                                        <Award className="mr-3 h-4 w-4 text-accent" /> My Certificates
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => router.push('/leaderboard')} className="rounded-xl py-2.5 cursor-pointer">
                                        <Trophy className="mr-3 h-4 w-4 text-primary" /> Leaderboard
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center gap-2 md:gap-3">
                        {/* Search — Desktop */}
                        <div className="hidden md:flex max-w-[220px] lg:max-w-[260px] relative group">
                            <form onSubmit={handleSearch} className="w-full relative">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                <Input
                                    type="text"
                                    placeholder="Search courses..."
                                    className="w-full pl-10 pr-4 h-10 bg-muted/30 border border-border/50 focus:border-primary/40 focus:bg-background focus:ring-2 focus:ring-primary/10 transition-all rounded-xl text-sm"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    aria-label="Search for courses and topics"
                                />
                            </form>
                        </div>

                        {/* User Menu */}
                        {user ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="relative h-10 w-10 rounded-xl p-0 border border-border/50 overflow-hidden hover:ring-2 hover:ring-primary/20 transition-all" aria-label="User account menu">
                                        <Avatar className="h-full w-full rounded-xl">
                                            {profile?.avatar_url ? (
                                                <div className="relative w-full h-full">
                                                    <Image
                                                        src={getAssetUrl(profile.avatar_url) || ''}
                                                        alt={profile.full_name || 'User'}
                                                        fill
                                                        className="object-cover"
                                                        sizes="40px"
                                                    />
                                                </div>
                                            ) : (
                                                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary text-xs rounded-xl">
                                                    <User className="h-4 w-4" />
                                                </AvatarFallback>
                                            )}
                                        </Avatar>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-60 rounded-2xl p-2" align="end" forceMount>
                                    <DropdownMenuLabel className="font-normal px-3 py-3">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10 rounded-xl border border-border">
                                                {profile?.avatar_url ? (
                                                    <div className="relative w-full h-full">
                                                        <Image
                                                            src={getAssetUrl(profile.avatar_url) || ''}
                                                            alt={profile.full_name || 'User'}
                                                            fill
                                                            className="object-cover rounded-xl"
                                                            sizes="40px"
                                                        />
                                                    </div>
                                                ) : (
                                                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary rounded-xl">
                                                        <User className="h-4 w-4" />
                                                    </AvatarFallback>
                                                )}
                                            </Avatar>
                                            <div className="flex flex-col space-y-0.5 min-w-0">
                                                <p className="text-sm font-bold leading-none truncate">{profile?.full_name || 'Student'}</p>
                                                <p className="text-xs leading-none text-muted-foreground truncate">{user.email}</p>
                                                {isAdmin && (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-accent mt-0.5">
                                                        <ShieldCheck className="w-3 h-3" />
                                                        {isSuperAdmin ? 'Owner' : 'Instructor'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuGroup>
                                        <DropdownMenuItem onClick={() => router.push('/profile')} className="rounded-xl py-2.5 cursor-pointer">
                                            <User className="mr-3 h-4 w-4" />
                                            <span>Profile</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => router.push('/dashboard')} className="rounded-xl py-2.5 cursor-pointer">
                                            <Layout className="mr-3 h-4 w-4" />
                                            <span>My Dashboard</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => router.push('/referral')} className="rounded-xl py-2.5 cursor-pointer">
                                            <Gift className="mr-3 h-4 w-4 text-amber-500" />
                                            <span>Refer & Earn 10%</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>
                                    {isAdmin && (
                                        <>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuGroup>
                                                <DropdownMenuItem onClick={() => router.push('/admin')} className="rounded-xl py-2.5 cursor-pointer">
                                                    <Settings className="mr-3 h-4 w-4" />
                                                    <span>{isSuperAdmin ? 'Admin Panel' : 'Instructor Panel'}</span>
                                                </DropdownMenuItem>
                                                {isSuperAdmin && (
                                                    <DropdownMenuItem onClick={() => router.push('/super-admin')} className="rounded-xl py-2.5 cursor-pointer">
                                                        <ShieldCheck className="mr-3 h-4 w-4 text-accent" />
                                                        <span>Super Admin</span>
                                                    </DropdownMenuItem>
                                                )}
                                            </DropdownMenuGroup>
                                        </>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => signOut()} className="text-destructive focus:text-destructive rounded-xl py-2.5 cursor-pointer">
                                        <LogOut className="mr-3 h-4 w-4" />
                                        <span>Log out</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Button variant="ghost" className="hidden sm:flex text-sm font-semibold h-10 px-5 rounded-xl" onClick={() => router.push('/login')}>
                                    Log in
                                </Button>
                                <Button className="text-xs sm:text-sm font-bold h-10 px-5 sm:px-6 rounded-xl bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] transition-all animate-pulse-glow" onClick={() => router.push('/login')}>
                                    Start Learning
                                </Button>
                            </div>
                        )}

                        {/* Mobile Menu Toggle */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden h-10 w-10 rounded-xl"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                        >
                            {isMobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
                        </Button>
                    </div>
                </div>

                {/* Mobile Search — always visible on mobile */}
                <div className="md:hidden pb-3 px-1">
                    <form onSubmit={handleSearch} className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search courses, internships..."
                            className="w-full pl-10 h-10 bg-muted/30 border border-border/50 focus:bg-background rounded-xl text-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            aria-label="Search courses"
                        />
                    </form>
                </div>
            </div>

            {/* Mobile Nav Menu — Full Overlay Drawer */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="lg:hidden fixed inset-0 z-[55] bg-black/50 backdrop-blur-sm"
                        />

                        {/* Drawer */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 250 }}
                            className="lg:hidden fixed right-0 top-0 h-[100dvh] w-[85%] max-w-[360px] z-[60] bg-background shadow-2xl flex flex-col overflow-hidden border-l border-border/50"
                        >
                            {/* Drawer Header */}
                            <div className="flex items-center justify-between h-16 px-5 border-b border-border/50 bg-background shrink-0">
                                <Link href="/" className="flex items-center gap-2.5" onClick={() => setIsMobileMenuOpen(false)}>
                                    <div className="bg-gradient-to-br from-primary to-accent p-2 rounded-xl">
                                        <BookOpen className="text-white w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col leading-none">
                                        <span className="font-extrabold text-lg gradient-text">HexaCore</span>
                                        <span className="text-[9px] font-bold text-muted-foreground tracking-widest uppercase">Classes</span>
                                    </div>
                                </Link>
                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl" onClick={() => setIsMobileMenuOpen(false)}>
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            {/* User Profile Card (when logged in) */}
                            {user && profile && (
                                <div className="px-5 py-4 border-b border-border/50">
                                    <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors">
                                        <Avatar className="h-12 w-12 rounded-xl border-2 border-primary/20">
                                            {profile.avatar_url ? (
                                                <div className="relative w-full h-full">
                                                    <Image
                                                        src={getAssetUrl(profile.avatar_url) || ''}
                                                        alt={profile.full_name || 'User'}
                                                        fill
                                                        className="object-cover rounded-xl"
                                                        sizes="48px"
                                                    />
                                                </div>
                                            ) : (
                                                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary rounded-xl">
                                                    <User className="h-5 w-5" />
                                                </AvatarFallback>
                                            )}
                                        </Avatar>
                                        <div className="min-w-0">
                                            <p className="font-bold text-sm truncate">{profile.full_name || 'Student'}</p>
                                            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                            {isAdmin && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-accent mt-0.5">
                                                    <ShieldCheck className="w-3 h-3" />
                                                    {isSuperAdmin ? 'Owner' : 'Instructor'}
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                </div>
                            )}

                            {/* Drawer Content */}
                            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 bg-background custom-scrollbar">
                                {/* Explore Section */}
                                <section>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground px-3 mb-2.5 opacity-60">Explore</p>
                                    <div className="grid grid-cols-1 gap-1">
                                        {[
                                            { name: 'Courses', path: '/courses', icon: GraduationCap },
                                            { name: 'Internships', path: '/courses?type=internship', icon: Briefcase },
                                            { name: 'Library', path: '/library', icon: Library },

                                            { name: 'Community', path: '/community', icon: MessageSquare },
                                        ].filter(link => !(user && link.name === 'About Us')).map((link) => (
                                            <Link
                                                key={link.path}
                                                href={link.path}
                                                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98] ${isActive(link.path)
                                                    ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/20'
                                                    : 'text-foreground hover:bg-muted/50'
                                                    }`}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            >
                                                <link.icon className="w-4.5 h-4.5 opacity-80" />
                                                <span>{link.name}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </section>

                                {/* My Learning Section */}
                                {user && (
                                    <section>
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground px-3 mb-2.5 opacity-60">My Learning</p>
                                        <div className="grid grid-cols-1 gap-1">
                                            {[
                                                { name: 'Dashboard', path: '/dashboard', icon: Layout },
                                                { name: 'Refer & Earn', path: '/referral', icon: Gift },
                                                { name: 'Practice Area', path: '/practice', icon: Code },
                                                { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
                                                { name: 'Certificates', path: '/certificate', icon: Award },
                                            ].map((link) => (
                                                <Link
                                                    key={link.path}
                                                    href={link.path}
                                                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98] ${isActive(link.path)
                                                        ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/20'
                                                        : 'text-foreground hover:bg-muted/50'
                                                        }`}
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                >
                                                    <link.icon className="w-4.5 h-4.5 opacity-80" />
                                                    <span>{link.name}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {/* Account Section */}
                                {user && (
                                    <section className="pt-4 border-t border-border/50">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground px-3 mb-2.5 opacity-60">Account</p>
                                        <div className="grid grid-cols-1 gap-1">
                                            {isAdmin && (
                                                <Link href="/admin" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold text-foreground hover:bg-muted/50 active:scale-[0.98]" onClick={() => setIsMobileMenuOpen(false)}>
                                                    <Settings className="w-4 h-4 opacity-70" />
                                                    <span>{isSuperAdmin ? 'Admin Panel' : 'Instructor Panel'}</span>
                                                </Link>
                                            )}
                                            {isSuperAdmin && (
                                                <Link href="/super-admin" className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold text-accent hover:bg-accent/5 active:scale-[0.98]" onClick={() => setIsMobileMenuOpen(false)}>
                                                    <ShieldCheck className="w-4 h-4" />
                                                    <span>Super Admin</span>
                                                </Link>
                                            )}
                                            <button
                                                onClick={() => { signOut(); setIsMobileMenuOpen(false); }}
                                                className="flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl text-sm font-semibold text-destructive hover:bg-destructive/5 active:scale-[0.98]"
                                            >
                                                <LogOut className="w-4 h-4 opacity-70" />
                                                <span>Log out</span>
                                            </button>
                                        </div>
                                    </section>
                                )}

                                {!user && (
                                    <div className="pt-6 mt-2 border-t border-border/50 px-2">
                                        <Button className="w-full h-14 rounded-2xl font-bold text-base bg-gradient-to-r from-primary to-accent shadow-xl shadow-primary/25 active:scale-[0.95] transition-all" onClick={() => { router.push('/login'); setIsMobileMenuOpen(false); }}>
                                            Start Learning — It's Free
                                        </Button>
                                        <p className="text-center text-xs text-muted-foreground mt-3">Free courses • Paid courses • Internships</p>
                                    </div>
                                )}

                                <div className="h-8" />
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </nav>
    );
}
