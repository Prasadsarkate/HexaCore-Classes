"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';
import { Plus, Image as ImageIcon, Code, Sparkles, MessageCircle, TrendingUp, MessagesSquare, Users, X } from 'lucide-react';
import { getDoubts, createDoubt, getCommunityStats, getAssetUrl } from '@/services/api';
import type { DoubtWithAnswers } from '@/types/types';
import PostCard from '@/components/community/PostCard';
import CommunitySidebar from '@/components/community/CommunitySidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

const COMMUNITY_GAS_URL = "https://script.google.com/macros/s/AKfycbw-uj7otkHI9bTlNG1j3n_n4SXmRInEiFvc_szcaxAhTTV8bxCuZCcNoB73WIeFfTG6/exec";

export default function Community() {
  const [doubts, setDoubts] = useState<DoubtWithAnswers[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState('general');
  const [question, setQuestion] = useState('');
  const [postType, setPostType] = useState<'post' | 'poll' | 'code'>('post');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [codeSnippet, setCodeSnippet] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [communityImageUrl, setCommunityImageUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [communityStats, setCommunityStats] = useState<{ channels: Record<string, number>, contributors: any[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { profile, user } = useAuth();
  const mobileChannels = [
    { id: 'general', name: 'General' },
    { id: 'web-dev', name: 'Web Dev' },
    { id: 'cyber', name: 'Cyber' },
    { id: 'showcase', name: 'Showcase' },
  ];

  const loadDoubts = useCallback(async (initial = false) => {
    if (initial) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const data = await getDoubts(activeChannel, user?.id);
      setDoubts(data || []);
      const stats = await getCommunityStats();
      setCommunityStats(stats || null);
    } catch (error) {
      console.error("Failed to load community posts", error);
    } finally {
      if (initial) setIsLoading(false);
      else setIsRefreshing(false);
    }
  }, [activeChannel, user?.id]);

  useEffect(() => {
    loadDoubts(true);
  }, [loadDoubts]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadDoubts(false);
      }
    }, 12000);

    const onFocus = () => loadDoubts(false);
    const onCommunityUpdated = () => loadDoubts(false);

    window.addEventListener('focus', onFocus);
    window.addEventListener('community:updated', onCommunityUpdated as EventListener);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('community:updated', onCommunityUpdated as EventListener);
    };
  }, [loadDoubts]);

  const handleSubmit = async () => {
    if (!question.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter your question',
        variant: 'destructive',
      });
      return;
    }

    if (!user) {
      toast({
        title: 'Login Required',
        description: 'You must be logged in to post in the community',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    const { error } = await createDoubt(
      user.id,
      question,
      activeChannel,
      postType,
      postType === 'code' ? codeSnippet : undefined,
      communityImageUrl || undefined,
      postType === 'poll' ? pollOptions.filter(opt => opt.trim() !== '') : undefined
    );
    setIsSubmitting(false);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Post Created',
        description: 'Your contribution has been shared with the community!',
      });
      setQuestion('');
      setPostType('post');
      setPollOptions(['', '']);
      setCodeSnippet('');
      setCommunityImageUrl(null);
      setIsDialogOpen(false);
      loadDoubts(false);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('community:updated'));
        localStorage.setItem('community_last_update', String(Date.now()));
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "Error", description: "File size must be less than 2MB", variant: "destructive" });
      return;
    }

    setIsUploadingImage(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64 = reader.result?.toString().split(',')[1];
      const payload = {
        base64: base64,
        mimeType: file.type,
        filename: `community_${user?.id}_${Date.now()}`
      };

      try {
        const response = await fetch(COMMUNITY_GAS_URL, {
          method: "POST",
          body: JSON.stringify(payload),
          headers: { "Content-Type": "text/plain" },
        });

        const result = await response.json();

        if (result.result === "success") {
          let finalUrl = result.url;
          if (finalUrl.includes('drive.google.com/file/d/')) {
            const id = finalUrl.split('/d/')[1].split('/')[0];
            finalUrl = `https://drive.google.com/uc?export=view&id=${id}`;
          }
          setCommunityImageUrl(finalUrl);
          toast({ title: "Success", description: "Image uploaded successfully!" });
        } else {
          throw new Error(result.message || "Upload failed");
        }
      } catch (error: any) {
        console.error("Upload Error:", error);
        toast({
          title: "Upload Failed",
          description: error.message || "Could not upload image.",
          variant: "destructive"
        });
      } finally {
        setIsUploadingImage(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300">
      <PageMeta
        title="Community Forum"
        description="Connect with other tech enthusiasts, ask questions, and share your knowledge on HexaCore Classes. A place for learners to build the tech future together."
        keywords="student community, tech forum, hexacore community, peer learning, student discussions"
      />
      
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 relative z-10">

        {/* Hero Header */}
        <div className="relative rounded-[3rem] bg-slate-900/40 border border-white/5 py-12 px-8 sm:px-14 overflow-hidden text-white backdrop-blur-xl shadow-2xl">
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/3" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
            <div className="space-y-6 max-w-2xl text-center md:text-left">
              <div className="flex justify-center md:justify-start">
                <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/20 font-black uppercase tracking-widest text-xs px-4 py-1.5 rounded-full backdrop-blur-md">
                  <Sparkles size={14} className="mr-2 inline" /> Tech Community
                </Badge>
              </div>
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Learn, Build & <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Grow Together</span>
              </h1>
              <p className="text-slate-400 max-w-xl text-lg font-medium leading-relaxed">
                Join a vibrant ecosystem of developers, designers, and creators. Ask questions, share your side projects, and network with peers.
              </p>
            </div>

            <div className="flex justify-center gap-4 shrink-0">
              <div className="glass-card-dark border border-white/10 px-6 py-5 rounded-[2rem] min-w-[160px] text-center md:text-left hover:-translate-y-1 transition-transform duration-300">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-3 text-slate-300">
                  <MessagesSquare size={16} className="text-blue-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Discussions</span>
                </div>
                <p className="text-white text-4xl font-black">{isLoading ? "..." : doubts.length > 1000 ? `${(doubts.length / 1000).toFixed(1)}k+` : doubts.length}</p>
              </div>
              <div className="glass-card-dark border border-white/10 px-6 py-5 rounded-[2rem] min-w-[160px] text-center md:text-left hover:-translate-y-1 transition-transform duration-300">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-3 text-slate-300">
                  <Users size={16} className="text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Contributors</span>
                </div>
                <p className="text-white text-4xl font-black">{communityStats?.contributors?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="relative z-20 pb-20">
          {/* Mobile Channel Switcher */}
          <div className="lg:hidden sticky top-[72px] z-40 mb-6 -mx-4 px-4 py-3 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {mobileChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setActiveChannel(channel.id)}
                  className={`shrink-0 px-5 h-11 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all ${activeChannel === channel.id
                    ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                    : 'bg-slate-900 border border-white/5 text-slate-400 hover:text-white'
                    }`}
                >
                  {channel.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7">

            {/* Left Sidebar - Hidden on small screens, shown as column */}
            <div className="hidden lg:block lg:col-span-3 order-2 lg:order-1">
              <CommunitySidebar activeChannel={activeChannel} onChannelChange={setActiveChannel} />
            </div>

            {/* Main Feed Area */}
            <div className="lg:col-span-9 space-y-8 order-1 lg:order-2">

              {/* Create Post Interface */}
              <div className="bg-slate-900/40 backdrop-blur-md rounded-[3rem] p-6 sm:p-8 border border-white/5 shadow-2xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex gap-4 items-center mb-6">
                  <Avatar className="w-12 h-12 rounded-2xl ring-2 ring-white/10 shadow-lg">
                    <AvatarImage src={getAssetUrl(profile?.avatar_url ?? undefined)} />
                    <AvatarFallback className="bg-primary/20 text-primary font-bold">{(profile?.username || 'G').slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar >
                  <div className="flex-1">
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <button
                          onClick={(e) => {
                            if (!user) {
                              e.preventDefault();
                              e.stopPropagation();
                              const loginUrl = new URL('/login', window.location.origin);
                              loginUrl.searchParams.set('from', '/community');
                              window.location.href = loginUrl.toString();
                            }
                          }}
                          className="w-full h-14 bg-slate-950/50 text-left px-6 rounded-2xl text-slate-400 font-bold transition-all border border-white/5 hover:border-primary/40 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 group"
                        >
                          What's on your mind, <span className="text-white font-black">{profile?.username || 'there'}</span>?
                          <Sparkles size={16} className="float-right mt-1 opacity-0 group-hover:opacity-100 text-primary transition-all" />
                        </button>
                      </DialogTrigger>
                      <DialogContent className="rounded-[2.5rem] border border-white/10 shadow-2xl p-0 overflow-hidden max-w-2xl bg-slate-950">
                        <div className="bg-slate-900/80 p-8 text-white relative border-b border-white/5">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-black tracking-tight text-white">Post to <span className="text-primary italic">#{activeChannel}</span></DialogTitle>
                            <DialogDescription className="text-slate-400 font-medium">
                              Your post will be visible to everyone in the community.
                            </DialogDescription>
                          </DialogHeader>
                        </div>
                        <div className="p-8 space-y-6">
                          <div className="space-y-4">
                            <Label htmlFor="question" className="text-sm font-black uppercase tracking-widest text-slate-500">Your Discussion</Label>
                            <Textarea
                              id="question"
                              placeholder={postType === 'poll' ? "Ask a question for your poll..." : "What would you like to discuss? Use markdown for code..."}
                              value={question}
                              onChange={(e) => setQuestion(e.target.value)}
                              rows={postType === 'post' ? 8 : 4}
                              className="rounded-[2rem] border-white/10 focus:border-primary focus:ring-primary/20 bg-slate-900/50 focus:bg-slate-900 text-white resize-none text-base p-6 transition-all"
                            />
                          </div>

                          {postType === 'code' && (
                            <div className="space-y-4 animate-in slide-in-from-top-2">
                              <Label className="text-sm font-black uppercase tracking-widest text-slate-400">Code Snippet</Label>
                              <Textarea
                                value={codeSnippet}
                                onChange={(e) => setCodeSnippet(e.target.value)}
                                placeholder="// Paste your code here..."
                                className="font-mono text-sm bg-slate-950 text-slate-100 rounded-2xl h-48 p-4 border border-white/5"
                              />
                            </div>
                          )}

                          {postType === 'poll' && (
                            <div className="space-y-4 animate-in slide-in-from-top-2">
                              <Label className="text-sm font-black uppercase tracking-widest text-slate-400">Poll Options</Label>
                              <div className="grid gap-3">
                                {pollOptions.map((opt, i) => (
                                  <Input
                                    key={i}
                                    placeholder={`Option ${i + 1}`}
                                    value={opt}
                                    onChange={(e) => {
                                      const newOpts = [...pollOptions];
                                      newOpts[i] = e.target.value;
                                      setPollOptions(newOpts);
                                    }}
                                    className="rounded-xl h-11 bg-slate-900/50 border-white/10 text-white"
                                  />
                                ))}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setPollOptions([...pollOptions, ''])}
                                  className="text-[10px] uppercase font-black tracking-widest text-primary hover:bg-primary/10 hover:text-primary"
                                >+ Add Option</Button>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <Button variant="outline" className="rounded-xl border-white/10 bg-slate-900 hover:bg-slate-800 text-white h-11 px-4 text-xs font-bold gap-2">
                              <Code size={16} className="text-primary" /> Attach Code
                            </Button>
                            <Button
                              variant="outline"
                              className="rounded-xl border-white/10 bg-slate-900 hover:bg-slate-800 text-white h-11 px-4 text-xs font-bold gap-2"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={isUploadingImage}
                            >
                              {isUploadingImage ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <ImageIcon size={16} className="text-primary" />
                              )}
                              {communityImageUrl ? 'Change Image' : 'Upload Image'}
                            </Button>

                            <input
                              type="file"
                              ref={fileInputRef}
                              className="hidden"
                              accept="image/*"
                              onChange={handleImageUpload}
                              aria-label="Upload Image"
                              title="Upload Image"
                            />
                          </div>

                          {communityImageUrl && (
                            <div className="relative rounded-2xl overflow-hidden border border-white/10 group">
                              <img src={communityImageUrl} alt="Upload Preview" className="w-full h-48 object-cover" />
                              <button
                                onClick={() => setCommunityImageUrl(null)}
                                className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
                                aria-label="Remove image preview"
                                title="Remove image preview"
                              >
                                <X size={16} aria-hidden="true" />
                              </button>
                            </div>
                          )}

                          <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="ml-auto min-w-[140px] h-12 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
                          >
                            {isSubmitting ? 'Posting...' : 'Share Post'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                <Separator className="bg-white/5" />

                <div className="flex items-center gap-4 mt-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mr-auto">Add to post:</span>
                  <button
                    onClick={() => {
                      if (!user) {
                        window.location.href = `/login?from=/community`;
                        return;
                      }
                      setPostType('post');
                      setIsDialogOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white font-bold text-xs transition-all group"
                  >
                    <ImageIcon size={16} className="text-rose-400 group-hover:scale-110 transition-transform" /> Image
                  </button>
                  <button
                    onClick={() => {
                      if (!user) {
                        window.location.href = `/login?from=/community`;
                        return;
                      }
                      setPostType('code');
                      setIsDialogOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white font-bold text-xs transition-all group"
                  >
                    <Code size={16} className="text-emerald-400 group-hover:scale-110 transition-transform" /> Code Snippet
                  </button>
                  <button
                    onClick={() => {
                      if (!user) {
                        window.location.href = `/login?from=/community`;
                        return;
                      }
                      setPostType('poll');
                      setIsDialogOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white font-bold text-xs transition-all group"
                  >
                    <MessageCircle size={16} className="text-blue-400 group-hover:scale-110 transition-transform" /> Poll
                  </button>
                </div>
              </div >

              {/* Trending / Notification Bar */}
              < div className="flex items-center gap-3 bg-blue-500/10 border border-blue-500/20 p-4 px-8 rounded-[2.5rem] shadow-sm shadow-blue-500/5 transition-all hover:shadow-md hover:shadow-blue-500/10 backdrop-blur-md" >
                <TrendingUp size={18} className="text-blue-400" />
                <p className="text-xs font-bold text-slate-300">
                  <span className="text-blue-400 font-black uppercase mr-2 tracking-widest">Trending:</span>
                  "How to get started with Cyber Security in 2026" - Join the conversation!
                </p>
                <div className="ml-auto flex items-center gap-3">
                  {isRefreshing && <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Syncing...</span>}
                  <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase h-8 hover:bg-blue-500/20 text-blue-400 rounded-xl">View Discussion</Button>
                </div>
              </div >

              {/* Doubts Feed */}
              < div className="space-y-10" >
                {
                  isLoading ? (
                    <div className="space-y-8" >
                      {
                        [1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-64 w-full rounded-[3rem] bg-slate-900/50" />
                        ))
                      }
                    </div>
                  ) : doubts.length > 0 ? (
                    <div className="space-y-10">
                      {doubts.map((doubt, idx) => (
                        <div key={doubt.id} className={`animate-in fade-in slide-in-from-bottom-2 delay-[${Math.min(idx * 40, 240)}ms]`}>
                          <PostCard doubt={doubt} onChanged={() => loadDoubts(false)} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-32 bg-slate-900/40 backdrop-blur-md rounded-[3rem] border border-white/5 space-y-6 shadow-xl">
                      <div className="w-28 h-28 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary/80 ring-8 ring-primary/5">
                        <MessageCircle size={48} />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black text-white">The feed is quiet...</h3>
                        <p className="text-slate-400 max-w-sm mx-auto font-medium">Be the first one to start a meaningful discussion or ask a question!</p>
                      </div>
                      <Button
                        onClick={() => setIsDialogOpen(true)}
                        className="h-12 px-8 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20"
                      >
                        Start a Discussion
                      </Button>
                    </div>
                  )}
              </div >
            </div >
          </div >

          {/* Mobile Floating New Post */}
          <div className="lg:hidden fixed bottom-4 right-4 z-50">
            <Button
              onClick={() => {
                setPostType('post');
                setIsDialogOpen(true);
              }}
              className="h-12 px-5 rounded-2xl shadow-2xl shadow-primary/25 font-black"
            >
              <Plus size={16} className="mr-2" />
              New Post
            </Button>
          </div>

          {/* Mobile Quick Composer Actions */}
          <div className="lg:hidden fixed bottom-4 left-4 right-[8.5rem] z-50">
            <div className="bg-white/95 backdrop-blur border border-slate-100 rounded-2xl p-2 shadow-xl">
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="ghost"
                  className="h-10 rounded-xl text-[10px] font-black uppercase tracking-widest"
                  onClick={() => { setPostType('post'); setIsDialogOpen(true); }}
                >
                  Post
                </Button>
                <Button
                  variant="ghost"
                  className="h-10 rounded-xl text-[10px] font-black uppercase tracking-widest"
                  onClick={() => { setPostType('code'); setIsDialogOpen(true); }}
                >
                  Code
                </Button>
                <Button
                  variant="ghost"
                  className="h-10 rounded-xl text-[10px] font-black uppercase tracking-widest"
                  onClick={() => { setPostType('poll'); setIsDialogOpen(true); }}
                >
                  Poll
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div >
  );
}
