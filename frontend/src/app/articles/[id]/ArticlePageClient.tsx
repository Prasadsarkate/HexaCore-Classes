"use client";

import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { getArticleById } from "@/services/api";
import { Article } from "@/types/types";
import ArticleClient from "@/components/common/ArticleClient";
import { User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from '@/components/ui/skeleton';

export default function ArticlePageShell() {
    const params = useParams();
    const id = params?.id as string;
    const navigate = useRouter();
    const [article, setArticle] = useState<Article | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let activeId = id;
        const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        
        // Grab real ID from URL if we're in static fallback or SEO slug mode
        if ((activeId === 'id' || activeId?.includes('-')) && typeof window !== 'undefined') {
            const parts = window.location.pathname.split('/');
            const pathId = parts[parts.length - 1];
            if (pathId && pathId !== 'id') {
                activeId = pathId;
            }
        }

        if (activeId && activeId.includes('-')) {
            const match = activeId.match(uuidRegex);
            if (match) activeId = match[0];
        }

        if (activeId && activeId !== 'id') {
            loadArticle(activeId);
        } else if (activeId === 'id') {
            setIsLoading(false);
        }
    }, [id]);

    const loadArticle = async (articleId: string) => {
        setIsLoading(true);
        try {
            const data = await getArticleById(articleId);
            if (data) {
                setArticle(data);
            } else {
                // handle not found
            }
        } catch (error) {
            console.error("Failed to load article:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
                <Skeleton className="h-12 w-3/4 rounded-2xl" />
                <Skeleton className="h-[400px] w-full rounded-3xl" />
                <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            </div>
        );
    }

    if (!article && !isLoading && id !== 'id') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white px-4">
                <div className="max-w-md w-full text-center space-y-6">
                    <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto border border-slate-100 shadow-sm">
                        <User size={40} className="text-slate-300" />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Article Not Found</h1>
                    <p className="text-slate-500 font-medium leading-relaxed">The article you're looking for might have been moved or deleted.</p>
                    <Button 
                        onClick={() => navigate.push('/articles')}
                        className="h-12 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-amber-500/20 transition-all active:scale-95"
                    >
                        Explore Other Articles
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <ArticleClient article={article || { title: 'Loading...', content: '', category: 'General', read_time: '...', thumbnail_url: '' } as Article} />
    );
}
