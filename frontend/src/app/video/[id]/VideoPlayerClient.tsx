"use client";

import { useRouter, usePathname, useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, useRef } from 'react';
import PageMeta from '@/components/common/PageMeta';
import { useAuth } from '@/contexts/AuthContext';
import { getVideoById, updateVideoProgress, getPlaylistVideos, getPlaylistById, getSubjectEnrollments, getAssetUrl } from '@/services/api';
import type { Video } from '@/types/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CheckCircle, AlertCircle, SkipForward, PlayCircle, Pause, Volume2, VolumeX, Maximize, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Slider } from '@/components/ui/slider';

// Custom scrollbar styles for the playlist sidebar
const scrollbarStyles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 10px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #cbd5e1;
  }
`;

// Declare YouTube API types for TS
declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
  }
}

export default function VideoPlayerClient() {
  const params = useParams();
  const id = params?.id as string;
  const searchParams = useSearchParams();
  const navigate = useRouter();
  const { profile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playlistContainerRef = useRef<HTMLDivElement>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [playlistVideos, setPlaylistVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMarkedComplete, setHasMarkedComplete] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showNextVideoPrompt, setShowNextVideoPrompt] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const autoplay = searchParams.get('autoplay') === 'true';
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getValidId = () => {
    let activeId = id;
    const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (activeId === 'id' && typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/');
      const videoIdx = parts.indexOf('video');
      if (videoIdx !== -1 && parts[videoIdx + 1]) {
        activeId = parts[videoIdx + 1];
      } else {
        activeId = parts[parts.length - 1];
      }
    }

    if (activeId && activeId.includes('-')) {
        const match = activeId.match(uuidRegex);
        if (match) return match[0];
    }
    return activeId;
  };

  useEffect(() => {
    if (authLoading) return;
    const activeId = getValidId();
    if (activeId && activeId !== 'id') {
      loadVideo(activeId);
    }
  }, [id, authLoading]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (showNextVideoPrompt && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (showNextVideoPrompt && countdown === 0) {
      playNextVideo();
    }
    return () => clearTimeout(timer);
  }, [showNextVideoPrompt, countdown]);

  const loadVideo = async (activeId: string) => {
    if (!activeId || activeId === 'id') return;
    const isNextLoad = !!video;
    if (!isNextLoad) setIsLoading(true);
    // setVideo(null); 
    setVideoError(false);
    setHasMarkedComplete(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setShowNextVideoPrompt(false);
    setCountdown(5);
    setIsPlayerReady(false);

    try {
      const videoData = await getVideoById(activeId);
      if (videoData) {
        if (videoData.playlist_id) {
          const playlistData = await getPlaylistById(videoData.playlist_id);
          if (playlistData) {
            const isPaidCourse = playlistData.course_type === 'paid' && playlistData.price && playlistData.price > 0;
            if (isPaidCourse) {
              const userId = profile?.id;
              const enrollments = userId ? await getSubjectEnrollments(userId) : [];
              const isEnrolled = !!userId && enrollments.some((e: any) => 
                e.subject_id === playlistData.subject_id || 
                e.subjectId === playlistData.subject_id || 
                e.id === playlistData.subject_id || 
                e.subject_id === playlistData.subject?.id || 
                e.subjectId === playlistData.subject?.id
              );
              if (!isEnrolled) {
                toast({
                  title: "Enrollment Required",
                  description: "Please enroll in this course to watch the video lectures.",
                  variant: "destructive"
                });
                navigate.push(`/playlist/${videoData.playlist_id}`);
                return;
              }
            }
          }
          const videos = await getPlaylistVideos(videoData.playlist_id);
          setPlaylistVideos(videos);
        }
        setVideo(videoData);
      }
    } catch (err) {
      setVideoError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // YouTube API Integration
  useEffect(() => {
    const videoId = extractYouTubeId(video?.video_url || '');
    if (!video || !videoId) return;

    if (playerRef.current && isPlayerReady && typeof playerRef.current.loadVideoById === 'function') {
        playerRef.current.loadVideoById(videoId);
        setDuration(playerRef.current.getDuration() || 0);
        setCurrentTime(0);
        setHasMarkedComplete(false);
        if (autoplay) {
            playerRef.current.playVideo();
            setIsPlaying(true);
        }
        return;
    }

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) return;

      const playerElement = document.getElementById('youtube-player');
      if (!playerElement) return;

      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch (e) { }
      }

      playerRef.current = new window.YT.Player('youtube-player', {
        host: 'https://www.youtube-nocookie.com',
        videoId: videoId,
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          disablekb: 1,
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : '',
        },
        events: {
          onReady: (event: any) => {
            setDuration(event.target.getDuration());
            setIsPlayerReady(true);
            if (autoplay) {
              event.target.playVideo();
              setIsPlaying(true);
            }
          },
          onStateChange: (event: any) => {
            const PLAYING = window.YT ? window.YT.PlayerState.PLAYING : 1;
            const PAUSED = window.YT ? window.YT.PlayerState.PAUSED : 2;
            const ENDED = window.YT ? window.YT.PlayerState.ENDED : 0;

            if (event.data === PLAYING) setIsPlaying(true);
            else if (event.data === PAUSED) setIsPlaying(false);
            else if (event.data === ENDED) handleVideoEnd();
          },
          onError: () => setVideoError(true),
        }
      });
    };

    const loadYouTubeAPI = () => {
      if (window.YT && window.YT.Player && window.YT.loaded) {
        initPlayer();
      } else {
        if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
          const tag = document.createElement('script');
          tag.src = "https://www.youtube.com/iframe_api";
          const firstScriptTag = document.getElementsByTagName('script')[0];
          firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
        }
        window.onYouTubeIframeAPIReady = initPlayer;
      }
    };

    loadYouTubeAPI();

    return () => {
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch (e) { }
        playerRef.current = null;
      }
    };
  }, [video, autoplay, isLoading]);

  // Keyboard seeking listeners startups Loaded
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const skipSecs = 5;
        let newTime = currentTime;

        if (e.key === 'ArrowRight') newTime = Math.min(duration, currentTime + skipSecs);
        else newTime = Math.max(0, currentTime - skipSecs);

        if (playerRef.current && isPlayerReady && typeof playerRef.current.seekTo === 'function') {
          playerRef.current.seekTo(newTime, true);
          setCurrentTime(newTime);
        } else if (videoRef.current) {
          videoRef.current.currentTime = newTime;
          setCurrentTime(newTime);
        }
      }
      
      if (e.key === ' ') { // Space to Play/Pause setups Loaded
        e.preventDefault();
        togglePlay();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTime, duration, isPlayerReady, isPlaying]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (playerRef.current && isPlayerReady && isPlaying && typeof playerRef.current.getCurrentTime === 'function') {
        const current = playerRef.current.getCurrentTime();
        setCurrentTime(current);
        const dur = playerRef.current.getDuration();
        if (dur > 0 && current / dur >= 0.9 && !hasMarkedComplete) {
          handleVideoEnd();
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, hasMarkedComplete, isPlayerReady]);

  useEffect(() => {
    if (video && playlistContainerRef.current) {
      const activeItem = playlistContainerRef.current.querySelector('[data-active="true"]');
      if (activeItem) {
        activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [video, playlistVideos]);

  const extractYouTubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/)|(?:(?:watch)?\?v(?:i)?=|\&v(?:i)?=))([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[1].length === 11) ? match[1] : null;
  };

  const getNextVideo = () => {
    if (!video || playlistVideos.length === 0) return null;
    const currentIndex = playlistVideos.findIndex(v => v.id === video.id);
    if (currentIndex === -1 || currentIndex === playlistVideos.length - 1) return null;
    return playlistVideos[currentIndex + 1];
  };

  const playNextVideo = () => {
    const nextVideo = getNextVideo();
    if (nextVideo) {
      loadVideo(nextVideo.id);
      window.history.pushState(null, '', `/video/${nextVideo.id}?autoplay=true`);
      setShowNextVideoPrompt(false);
      setCountdown(5);
    }
  };

  const handleVideoEnd = async () => {
    if (!profile || !video || hasMarkedComplete) return;
    setHasMarkedComplete(true);
    setIsPlaying(false);

    if (video.playlist_id) {
      await updateVideoProgress(profile.id, video.id, video.playlist_id, video.duration, true);
      toast({ title: 'Video Completed!', description: 'Great job! Keep learning.' });
    }

    const nextVideo = getNextVideo();
    if (nextVideo) setShowNextVideoPrompt(true);
  };

  const togglePlay = () => {
    if (playerRef.current && isPlayerReady) {
      if (isPlaying && typeof playerRef.current.pauseVideo === 'function') playerRef.current.pauseVideo();
      else if (!isPlaying && typeof playerRef.current.playVideo === 'function') playerRef.current.playVideo();
      setIsPlaying(!isPlaying);
    } else if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (values: number[]) => {
    const time = values[0];
    if (playerRef.current && isPlayerReady && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(time, true);
      setCurrentTime(time);
    } else if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleMute = () => {
    if (playerRef.current && isPlayerReady && typeof playerRef.current.isMuted === 'function') {
      const currentlyMuted = playerRef.current.isMuted();
      if (currentlyMuted) {
        playerRef.current.unMute();
        setIsMuted(false);
      } else {
        playerRef.current.mute();
        setIsMuted(true);
      }
    } else if (videoRef.current) {
      const newMute = !videoRef.current.muted;
      videoRef.current.muted = newMute;
      setIsMuted(newMute);
    } else {
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (values: number[]) => {
    const v = values[0];
    setVolume(v);
    if (playerRef.current && isPlayerReady && typeof playerRef.current.setVolume === 'function') {
      playerRef.current.setVolume(v);
    } else if (videoRef.current) {
      videoRef.current.volume = v / 100;
    }
    setIsMuted(v === 0);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h > 0 ? h + ':' : ''}${m < 10 && h > 0 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading video...</p>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Video not found</p>
          <Button onClick={() => navigate.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  const videoId = extractYouTubeId(video.video_url);
  const isYouTube = !!videoId;
  const nextVideo = getNextVideo();

  return (
    <div className="min-h-screen bg-background pb-20" onMouseMove={handleMouseMove}>
      <PageMeta
        title={video.title}
        description={video.description || ""}
      />
      <style>{scrollbarStyles}</style>
      <div className={`bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md transition-opacity duration-300 ${!showControls && isPlaying ? 'opacity-0' : 'opacity-100'}`}>
        <div className="px-3 sm:px-4 py-3 sm:py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate.back()}
            className="text-primary-foreground hover:bg-primary-foreground/10 mb-2 h-8 sm:h-9"
          >
            <ArrowLeft size={18} className="sm:w-5 sm:h-5 mr-1 sm:mr-2" strokeWidth={1.5} />
            Back
          </Button>
          <h1 className="text-lg sm:text-xl font-bold line-clamp-2">{video.title}</h1>
        </div>
      </div>

      <div className="max-w-[2000px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 p-3 sm:p-4 lg:p-6">
          <div className="flex-1 lg:max-w-[calc(100%-400px)]">
            <div
              ref={containerRef}
              className="w-full bg-black relative rounded-lg sm:rounded-xl overflow-hidden shadow-2xl aspect-video group"
            >
              {isYouTube ? (
                <div className="absolute inset-0 w-full h-full pointer-events-none">
                  <div id="youtube-player" className="w-full h-full" />
                </div>
              ) : (
                <video
                  ref={videoRef}
                  className="w-full h-full"
                  onEnded={handleVideoEnd}
                  onTimeUpdate={() => {
                    if (videoRef.current) {
                      setCurrentTime(videoRef.current.currentTime);
                      setDuration(videoRef.current.duration);
                    }
                  }}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setVideoError(true)}
                  poster={video.thumbnail_url}
                  autoPlay={autoplay}
                >
                  <source src={video.video_url} type="video/mp4" />
                </video>
              )}

              <div
                className={`absolute inset-0 z-10 cursor-pointer flex items-center justify-center transition-all duration-300 ${!isPlaying && !isLoading && showControls ? 'bg-black/30' : ''}`}
                onClick={togglePlay}
              >
                {!isPlaying && !isLoading && showControls && (
                  <div className="text-center group">
                    <div className="w-20 h-20 bg-primary/90 rounded-full flex items-center justify-center shadow-2xl transform transition-all group-hover:scale-110 mb-4 mx-auto">
                      <Play size={40} className="text-white ml-2" fill="currentColor" />
                    </div>
                  </div>
                )}
              </div>

              <div className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 pt-10 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
                <div className="mb-4 group/slider">
                  <Slider
                    value={[currentTime]}
                    max={duration || 100}
                    step={0.1}
                    onValueChange={handleSeek}
                    className="cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button onClick={togglePlay} className="text-white hover:text-primary transition-colors" aria-label={isPlaying ? "Pause" : "Play"}>
                      {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                    </button>
                    <div className="flex items-center gap-2 group/vol">
                      <button onClick={toggleMute} className="text-white hover:text-primary transition-colors" aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}>
                        {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                      </button>
                    </div>
                    <span className="text-white text-xs sm:text-sm font-medium">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button onClick={toggleFullscreen} className="text-white hover:text-primary transition-colors" aria-label="Toggle Fullscreen">
                      <Maximize size={20} />
                    </button>
                  </div>
                </div>
              </div>

              {showNextVideoPrompt && nextVideo && (
                <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 p-4">
                  <div className="bg-card rounded-2xl p-6 max-w-sm w-full text-center border border-border">
                    <SkipForward size={32} className="text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-1">Up Next</h3>
                    <p className="text-muted-foreground mb-4">Starting in {countdown}...</p>
                    <div className="bg-muted p-3 rounded-xl mb-6">
                      <p className="font-semibold text-sm line-clamp-2">{nextVideo.title}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6">
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">{video.title}</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{video.description}</p>
            </div>
          </div>

          <div className="lg:w-[380px] shrink-0 space-y-6">
            {playlistVideos.length > 0 && (
              <div className="bg-card rounded-2xl p-5 border border-border shadow-lg sticky top-4">
                <h3 className="font-bold text-lg mb-4">Playlist</h3>
                <div ref={playlistContainerRef} className="space-y-3 max-h-[420px] overflow-y-auto pr-2 custom-scrollbar">
                  {playlistVideos.map((v, i) => (
                    <button
                      key={v.id}
                      onClick={() => { loadVideo(v.id); window.history.pushState(null, '', `/video/${v.id}`); }}
                      data-active={v.id === video.id}
                      className={`w-full group flex items-center gap-3 p-2 rounded-xl transition-all text-left ${v.id === video.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted'}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${v.id === video.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>{i + 1}</div>
                      <div className="min-w-0 pr-1">
                        <p className={`text-sm font-bold line-clamp-2 ${v.id === video.id ? 'text-primary' : 'text-slate-900 group-hover:text-primary'}`}>{v.title}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
