import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, ChevronLeft, Share2, Bookmark, MessageCircle, User, Sparkles, Pencil, Trash2 } from 'lucide-react';
import { useAuth } from "@/contexts/AuthContext";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getAssetUrl } from '@/services/api';
import type { Article } from '@/types/types';
import { format } from 'date-fns';
import Image from 'next/image';

interface ArticleClientProps {
    article: Article;
}

export default function ArticleClient({ article }: ArticleClientProps) {
    const navigate = useRouter();
    const { profile } = useAuth();
    const [isSaved, setIsSaved] = useState(false);
    const [comments, setComments] = useState<{ id: string, text: string, createdAt: string, author: string, userId?: string }[]>([]);
    const [newComment, setNewComment] = useState("");
    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editText, setEditText] = useState("");

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedList = JSON.parse(localStorage.getItem('hexa_saved_articles') || '[]');
            setIsSaved(savedList.includes(article.id));

            const localComments = JSON.parse(localStorage.getItem(`hexa_comments_${article.id}`) || '[]');
            setComments(localComments);
        }
    }, [article.id]);

    const handleShare = async () => {
        if (typeof window !== 'undefined' && navigator.share) {
            try {
                await navigator.share({
                    title: article.title,
                    url: window.location.href,
                });
            } catch (err) {
                console.error(err);
            }
        } else {
            if (typeof window !== 'undefined') {
                navigator.clipboard.writeText(window.location.href);
                alert("Link copied to clipboard!");
            }
        }
    };

    const handleSave = () => {
        const savedList = JSON.parse(localStorage.getItem('hexa_saved_articles') || '[]');
        let newList;
        if (savedList.includes(article.id)) {
            newList = savedList.filter((id: string) => id !== article.id);
            setIsSaved(false);
        } else {
            newList = [...savedList, article.id];
            setIsSaved(true);
        }
        localStorage.setItem('hexa_saved_articles', JSON.stringify(newList));
    };

    const handleAddComment = () => {
        if (!newComment.trim()) return;
        const comment = {
            id: Date.now().toString(),
            text: newComment,
            createdAt: new Date().toISOString(),
            author: profile?.full_name || profile?.username || 'Student',
            userId: profile?.id
        };
        const newList = [...comments, comment];
        setComments(newList);
        localStorage.setItem(`hexa_comments_${article.id}`, JSON.stringify(newList));
        setNewComment("");
    };

    const handleDeleteComment = (commentId: string) => {
        const newList = comments.filter(c => c.id !== commentId);
        setComments(newList);
        localStorage.setItem(`hexa_comments_${article.id}`, JSON.stringify(newList));
    };

    const handleStartEdit = (comment: any) => {
        setEditingCommentId(comment.id);
        setEditText(comment.text);
    };

    const handleSaveEdit = (commentId: string) => {
        const newList = comments.map(c => c.id === commentId ? { ...c, text: editText } : c);
        setComments(newList);
        localStorage.setItem(`hexa_comments_${article.id}`, JSON.stringify(newList));
        setEditingCommentId(null);
        setEditText("");
    };

    const scrollToComments = () => {
        document.getElementById('comments-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    const renderMarkdown = (content: string) => {
        if (!content) return '';

        // Simple markdown to HTML converter
        let html = content
            // Headers
            .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-black mt-8 mb-4">$1</h1>')
            .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-black mt-6 mb-3 text-slate-900">$1</h2>')
            .replace(/^### (.*$)/gm, '<h3 class="text-xl font-black mt-5 mb-2 text-slate-900">$1</h3>')
            // Bold
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Italic
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            // Blockquotes
            .replace(/^> (.*$)/gm, '<blockquote class="border-l-4 border-primary/30 pl-6 py-2 my-6 italic text-slate-500 bg-slate-50/50 rounded-r-2xl">$1</blockquote>')
            // Lists (Unordered)
            .replace(/^\s*[-*+] (.*$)/gm, '<li class="ml-4 mb-2">$1</li>')
            // Code blocks
            .replace(/```([\s\S]*?)```/g, '<pre class="bg-slate-900 text-slate-100 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] my-6 overflow-x-auto font-mono text-xs md:text-sm border border-white/10 shadow-2xl max-w-full"><code>$1</code></pre>')
            // Inline code
            .replace(/`(.*?)`/g, '<code class="bg-slate-100 text-primary px-1.5 py-0.5 rounded-md font-mono text-xs font-bold">$1</code>')
            // Links
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary hover:underline font-bold" target="_blank" rel="noopener noreferrer">$1</a>')
            // Images
            .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="rounded-[2.5rem] my-8 shadow-xl border border-slate-100 w-full" />');

        // Wrap consecutive <li> into <ul>
        html = html.replace(/(<li.*<\/li>)/g, '<ul class="list-disc my-6 space-y-2">$1</ul>');

        // Final paragraph cleanup (wrap lines that aren't tags)
        const lines = html.split('\n');
        const processedLines = lines.map(line => {
            if (line.trim() === '') return '<br/>';
            if (line.startsWith('<')) return line;
            return `<p class="text-slate-600 leading-[1.8] mb-6">${line}</p>`;
        });

        return processedLines.join('\n');
    };

    return (
        <div className="min-h-screen pb-24 bg-white">
            {/* Navigation & Header */}
            <div className="bg-slate-900 border-b border-slate-800 text-white pb-8 sm:pb-16 pt-6 sm:pt-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3" />
                <div className="max-w-4xl mx-auto px-4 relative z-10">
                    <Button
                        variant="ghost"
                        onClick={() => navigate.push('/articles')}
                        className="mb-6 sm:mb-12 hover:bg-white/10 rounded-2xl gap-2 font-bold text-slate-300 group h-12"
                    >
                        <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform text-amber-500" /> Back to Knowledge Base
                    </Button>

                    <div className="space-y-4 sm:space-y-8">
                        <Badge className="bg-amber-500/20 text-amber-500 border border-amber-500/30 font-black uppercase tracking-[0.2em] px-5 h-8 text-[10px] rounded-full">
                            {article.category}
                        </Badge>

                        <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] break-words">
                            {article.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-4 sm:gap-8 pt-4 mt-4 sm:pt-8 sm:mt-8 border-t border-white/10 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden shadow-sm flex items-center justify-center">
                                    {article.author?.avatar_url ? (
                                        <div className="relative w-full h-full">
                                            <Image
                                                src={getAssetUrl(article.author.avatar_url) || ''}
                                                alt={article.author?.full_name || "Author"}
                                                fill
                                                className="object-cover"
                                                sizes="48px"
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                                            <User size={20} className="text-slate-300" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <p className="text-base font-black text-white tracking-tight">{article.author?.full_name || "HexaCore Global"}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        {article.author?.full_name ? "Verified Author" : "Editorial Team"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] border-l border-white/10 pl-8">
                                <span className="flex items-center gap-2">
                                    <Calendar size={14} className="text-amber-500" />
                                    {article.created_at ? format(new Date(article.created_at), 'MMM dd, yyyy') : 'Recently'}
                                </span>
                                <span className="flex items-center gap-2"><Clock size={14} className="text-amber-500" /> {article.read_time}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Featured Image */}
            <div className="max-w-5xl mx-auto px-4 lg:px-0 py-12">
                <div className="aspect-[16/7] w-full rounded-[3.5rem] overflow-hidden shadow-2xl shadow-slate-200/50 border border-slate-100 bg-slate-50 flex items-center justify-center relative group">
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    {article.thumbnail_url ? (
                        <Image
                            src={getAssetUrl(article.thumbnail_url) || ''}
                            alt={article.title}
                            fill
                            priority
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-[2s]"
                            sizes="(max-width: 1024px) 100vw, 1024px"
                        />
                    ) : (
                        <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                            <Sparkles className="text-slate-200 w-24 h-24" />
                        </div>
                    )}
                </div>
            </div>

            {/* Article Content */}
            <article className="max-w-4xl mx-auto px-4 py-8">
                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Share & Actions Sidebar */}
                    <div className="lg:w-16 flex lg:flex-col items-center gap-4 sticky top-32 h-fit order-2 lg:order-1">
                        <Button onClick={handleShare} variant="outline" size="icon" className="w-14 h-14 rounded-[1.25rem] border-slate-100 shadow-sm hover:border-primary/30 hover:text-primary hover:shadow-xl hover:shadow-primary/5 transition-all bg-white" aria-label="Share this article">
                            <Share2 size={22} aria-hidden="true" />
                        </Button>
                        <Button onClick={handleSave} variant="outline" size="icon" className="w-14 h-14 rounded-[1.25rem] border-slate-100 shadow-sm hover:border-primary/30 hover:text-primary hover:shadow-xl hover:shadow-primary/5 transition-all bg-white" aria-label="Bookmark this article">
                            <Bookmark size={22} aria-hidden="true" className={isSaved ? "fill-primary text-primary" : ""} />
                        </Button>
                        <Button onClick={scrollToComments} variant="outline" size="icon" className="w-14 h-14 rounded-[1.25rem] border-slate-100 shadow-sm hover:border-primary/30 hover:text-primary hover:shadow-xl hover:shadow-primary/5 transition-all bg-white" aria-label="View comments">
                            <MessageCircle size={22} aria-hidden="true" />
                        </Button>
                    </div>

                    {/* Body Text */}
                    <div className="flex-1 order-1 lg:order-2">
                        <div
                            className="article-content prose prose-slate prose-lg max-w-none prose-headings:font-black prose-headings:tracking-tight prose-p:text-slate-600 prose-p:leading-[1.8] prose-strong:text-slate-900 prose-img:rounded-[1.5rem] md:prose-img:rounded-[2.5rem] prose-a:text-primary prose-a:no-underline hover:prose-a:underline font-medium break-words overflow-hidden"
                            dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content || '') }}
                        />

                        {article.tags && (
                            <div className="pt-20 mt-20 border-t border-slate-100">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 mb-6 italic">Discovery Tags</p>
                                <div className="flex flex-wrap gap-2">
                                    {article.tags.split(',').map(tag => (
                                        <Badge key={tag} variant="secondary" className="bg-slate-50 text-slate-400 border-slate-100/50 hover:bg-primary/5 hover:text-primary hover:border-primary/20 transition-all cursor-pointer font-bold px-6 py-2 rounded-xl text-[11px]">
                                            #{tag.trim().toLowerCase()}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                        {/* Comments Section */}
                        <div id="comments-section" className="pt-20 mt-20 border-t border-slate-100 max-w-none">
                            <h3 className="text-2xl font-black text-slate-900 mb-6">Comments ({comments.length})</h3>
                            
                            <div className="space-y-4 mb-8">
                                <textarea 
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Write a comment..."
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl h-24 focus:outline-none focus:border-primary/50 text-slate-700 font-medium"
                                />
                                <div className="flex justify-end">
                                    <Button onClick={handleAddComment} className="bg-primary hover:bg-primary/90 text-white font-bold rounded-xl px-6">Post Comment</Button>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {comments.length === 0 ? (
                                    <p className="text-slate-400 font-medium text-sm italic">No comments yet. Be the first to join the discussion!</p>
                                ) : (
                                    comments.map((comment: any) => (
                                        <div key={comment.id} className="group flex gap-4 p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50 relative">
                                            <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center font-black text-slate-500 text-sm shadow-sm">
                                                {comment.author ? comment.author[0].toUpperCase() : 'S'}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-semibold text-slate-900 text-sm">{comment.author}</h4>
                                                        {(comment.userId === profile?.id || (!comment.userId && comment.author === 'Student')) && (
                                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button onClick={() => handleStartEdit(comment)} aria-label="Edit comment" className="text-slate-400 hover:text-primary p-1 rounded-md hover:bg-slate-100"><Pencil size={12} /></button>
                                                                <button onClick={() => handleDeleteComment(comment.id)} aria-label="Delete comment" className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-slate-100"><Trash2 size={12} /></button>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="text-[10px] font-medium text-slate-400">{format(new Date(comment.createdAt), 'MMM dd, h:mm a')}</span>
                                                </div>
                                                {editingCommentId === comment.id ? (
                                                    <div className="space-y-2 mt-2">
                                                        <textarea 
                                                            aria-label="Edit comment"
                                                            placeholder="Edit your comment..."
                                                            value={editText}
                                                            onChange={(e) => setEditText(e.target.value)}
                                                            className="w-full p-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary/40 text-slate-700 h-16"
                                                        />
                                                        <div className="flex justify-end gap-2">
                                                            <button onClick={() => setEditingCommentId(null)} className="text-xs font-bold text-slate-400 hover:text-slate-600">Cancel</button>
                                                            <button onClick={() => handleSaveEdit(comment.id)} className="text-xs font-bold text-primary hover:text-primary/80">Save</button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="text-slate-600 text-sm leading-relaxed">{comment.text}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </article>

            {/* Newsletter CTA */}
            <div className="max-w-3xl mx-auto px-4 mt-12 text-center py-10 bg-slate-950 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 opacity-30" />
                <div className="relative z-10 space-y-4">
                    <h3 className="text-xl font-black">Enjoyed this article?</h3>
                    <p className="text-slate-400 text-sm font-medium px-4">Subscribe to our newsletter for weekly educational insights.</p>
                    <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto pt-2">
                        <input className="h-11 bg-white/5 border border-white/10 rounded-xl px-5 text-sm flex-1 focus:outline-none focus:border-primary transition-colors" placeholder="Enter your email" aria-label="Email for newsletter subscription" />
                        <Button className="h-11 rounded-xl bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest text-[9px] px-6" aria-label="Subscribe to newsletter">Subscribe</Button>
                    </div>
                </div>
            </div>
        </div >
    );
}
