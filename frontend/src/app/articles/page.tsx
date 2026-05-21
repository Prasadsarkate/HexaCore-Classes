"use client";

import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from 'react';
import { Calendar, User, Clock, ChevronRight, Search, BookOpen, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { getArticles, getAssetUrl } from '@/services/api';
import type { Article } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import PageMeta from '@/components/common/PageMeta';
import { generateSlug } from '@/utils/slug';

export default function Articles() {
    const navigate = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTopic, setActiveTopic] = useState("All");
    const [articles, setArticles] = useState<Article[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const topicOptions = ["All", "Development", "Design", "Cybersecurity", "Soft Skills", "Business", "Marketing"];

    useEffect(() => {
        loadArticles();
    }, []);

    const loadArticles = async () => {
        setIsLoading(true);
        try {
            const data = await getArticles();
            setArticles(data || []);
        } catch (error) {
            console.error("Failed to load articles", error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredArticles = articles.filter(article => {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
            article.title.toLowerCase().includes(query) ||
            article.category.toLowerCase().includes(query);
        const matchesTopic = activeTopic === "All" || article.category.toLowerCase().includes(activeTopic.toLowerCase());
        return matchesSearch && matchesTopic;
    });

    return (
        <div className="min-h-screen bg-slate-50/50">
            <PageMeta
                title="Articles & Insights"
                description="Stay updated with the latest in technology, ethical hacking, and career advice. Explore expert-written articles and tutorials on HexaCore Classes."
                keywords="tech blog, ethical hacking tutorials, programming articles, HexaCore insights"
            />

            <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">

                {/* Blog Header */}
                <header className="relative rounded-[2rem] bg-slate-900 border border-slate-800 py-10 px-8 sm:px-12 overflow-hidden text-white shadow-2xl">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                        <div className="space-y-4 max-w-2xl text-center lg:text-left">
                            <div className="flex justify-center lg:justify-start">
                                <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30 font-black uppercase tracking-widest text-[10px] px-3 py-0.5">
                                    <Sparkles size={12} className="mr-2" /> Knowledge Base
                                </Badge>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-black tracking-tighter animate-in fade-in slide-in-from-bottom-2 duration-700">
                                Latest <span className="text-amber-400 italic">Articles</span> & Insights
                            </h1>
                            <p className="text-slate-400 max-w-xl text-sm md:text-base font-medium mx-auto lg:mx-0">
                                Stay updated with top educational trends, expert technical tutorials, and career advice curated for your growth.
                            </p>
                        </div>

                        <div className="w-full lg:max-w-md space-y-4">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-400 transition-colors" size={18} />
                                <Input
                                    className="h-14 pl-12 rounded-2xl border-slate-700 bg-white/5 text-white shadow-inner focus:ring-amber-400/30 focus:border-amber-400/50 transition-all placeholder:text-slate-500 font-medium"
                                    placeholder="Search articles by title or topic..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <p className="text-xs font-semibold text-slate-400 text-center lg:text-left">
                                {isLoading ? 'Loading articles...' : `${filteredArticles.length} articles found`}
                            </p>
                            <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                                {topicOptions.map(topic => (
                                    <button
                                        key={topic}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTopic === topic
                                            ? "bg-amber-400 text-slate-900 shadow-md scale-105"
                                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                                            }`}
                                        onClick={() => setActiveTopic(topic)}
                                    >
                                        {topic}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="space-y-8">
                    <div className="flex justify-between items-center px-2">
                        <h2 className="text-2xl font-black text-slate-900">Featured Posts</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {isLoading ? (
                            [1, 2, 3, 4, 5, 6].map(i => (
                                <Card key={i} className="overflow-hidden border-border/40 flex flex-col h-full bg-card rounded-3xl">
                                    <Skeleton className="aspect-[16/10] w-full" />
                                    <CardContent className="p-6 space-y-4">
                                        <div className="flex gap-4">
                                            <Skeleton className="h-4 w-20" />
                                            <Skeleton className="h-4 w-20" />
                                        </div>
                                        <Skeleton className="h-8 w-full" />
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-2/3" />
                                    </CardContent>
                                </Card>
                            ))
                        ) : filteredArticles.map((article) => (
                            <Card key={article.id} className="group overflow-hidden border-border/40 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col h-full bg-card rounded-3xl">
                                {/* Thumbnail */}
                                <div className="relative aspect-[16/10] overflow-hidden bg-slate-50 flex items-center justify-center">
                                    <img
                                        src={getAssetUrl(article.thumbnail_url)}
                                        alt={article.title}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?q=80&w=1000&auto=format&fit=crop';
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                                    <Badge className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-slate-900 border-0 font-bold px-3 shadow-md">
                                        {article.category}
                                    </Badge>
                                </div>

                                <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            <span className="flex items-center gap-1.5"><Calendar size={12} className="text-amber-500" /> {format(new Date(article.created_at), 'MMM dd, yyyy')}</span>
                                            <span className="flex items-center gap-1.5"><Clock size={12} className="text-amber-500" /> {article.read_time}</span>
                                        </div>
                                        <h2 className="text-xl font-black leading-tight group-hover:text-amber-500 transition-colors line-clamp-2">
                                            {article.title}
                                        </h2>
                                        <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed font-medium">
                                            {article.content?.substring(0, 150)}...
                                        </p>
                                    </div>

                                    <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 border border-white overflow-hidden shadow-sm flex items-center justify-center">
                                                {article.author?.avatar_url ? (
                                                    <img
                                                        src={getAssetUrl(article.author.avatar_url)}
                                                        alt={article.author?.full_name || "Author"}
                                                        referrerPolicy="no-referrer"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <User size={14} className="text-slate-400" />
                                                )}
                                            </div>
                                            <span className="text-xs font-bold text-slate-700">{article.author?.full_name || "HexaCore Global"}</span>
                                        </div>
                                        <Button variant="ghost"
                                            onClick={() => navigate.push(`/articles/${generateSlug(article.title)}-${article.id}`)}
                                            className="p-0 h-auto font-black text-amber-500 hover:bg-transparent group/btn tracking-wide uppercase text-[10px]">
                                            Read More <ChevronRight size={14} className="ml-1 transition-transform group-hover/btn:translate-x-1" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {filteredArticles.length === 0 && (
                        <div className="text-center py-24 bg-slate-50 rounded-[3rem] space-y-4">
                            <BookOpen size={48} className="mx-auto text-slate-300" />
                            <h3 className="text-xl font-bold">No articles found</h3>
                            <p className="text-slate-500">Try searching for something else or browse our categories.</p>
                            <Button variant="outline" onClick={() => setSearchQuery("")} className="rounded-xl">Clear filters</Button>
                        </div>
                    )}

                    <div className="mt-16 text-center">
                        <Button
                            variant="outline"
                            className="rounded-xl"
                            onClick={() => {
                                setSearchQuery("");
                                setActiveTopic("All");
                            }}
                        >
                            Reset Search & Filters
                        </Button>
                    </div>
                </div>
            </div>
        </div >
    );
}
