"use client";

import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { User, LogOut, Clock, Video, Edit, Mail, Phone, Calendar, Facebook, Twitter, Linkedin, Instagram, Trophy, Star, Target, Camera, Trash2, CheckCircle, BookOpen, Award, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getUserProgress, updateProfile, getVideos, getStudentStats, getRecentActivity, getMyCertificates, claimCertificate, getSubjects, getSubjectEnrollments, getPlaylists } from '@/services/api';
import type { UserProgress, StudentStats, Subject } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Progress } from "@/components/ui/progress";
import ProfilePhotoUpload from '@/components/ProfilePhotoUpload';
import PageMeta from '@/components/common/PageMeta';

export default function Profile() {
  const { profile, signOut, refreshProfile } = useAuth();
  const navigate = useRouter();
  const { toast } = useToast();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [totalVideos, setTotalVideos] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [studentStats, setStudentStats] = useState<StudentStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [enrolledSubjects, setEnrolledSubjects] = useState<Subject[]>([]);
  const [allSubjects, setAllSubjects] = useState<Subject[]>([]);
  const [allPlaylists, setAllPlaylists] = useState<any[]>([]);
  const [isClaiming, setIsClaiming] = useState<string | null>(null);


  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    bio: '',
    avatar_url: '',
    facebook_url: '',
    twitter_url: '',
    linkedin_url: '',
    instagram_url: '',
  });

  useEffect(() => {
    if (profile) {
      loadData();
      setFormData({
        full_name: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        date_of_birth: profile.date_of_birth || '',
        bio: profile.bio || '',
        avatar_url: profile.avatar_url || '',
        facebook_url: profile.facebook_url || '',
        twitter_url: profile.twitter_url || '',
        linkedin_url: profile.linkedin_url || '',
        instagram_url: profile.instagram_url || '',
      });
    }
  }, [profile]);

  const loadData = async () => {
    if (!profile) return;

    try {
      const [progressRaw, allVideos, stats, activity, certsData, subjectsData, enrollmentsData, playlistsData] = await Promise.all([
        getUserProgress(profile.id, true),
        getVideos(),
        getStudentStats(profile.id),
        getRecentActivity(profile.id),
        getMyCertificates(),
        getSubjects(),
        getSubjectEnrollments(profile.id),
        getPlaylists()
,
        getPlaylists()
      ]);

      const completedCount = Array.isArray(progressRaw) ? progressRaw.filter((p: any) => Number(p.completed) === 1).length : 0;
      const totalTime = Array.isArray(progressRaw) ? progressRaw.reduce((acc: number, p: any) => acc + (Number(p.watch_time) || 0), 0) : 0;
      const totalVideosCount = allVideos.length;
      const percentage = totalVideosCount > 0 ? (completedCount / totalVideosCount) * 100 : 0;

      setTotalVideos(totalVideosCount);
      setStudentStats(stats);
      setRecentActivity(activity);
      setCertificates(certsData || []);
      setAllSubjects(subjectsData || []);
      setAllPlaylists(playlistsData || []);

      if (Array.isArray(subjectsData) && Array.isArray(enrollmentsData)) {
          const enrolled = subjectsData.filter(s => enrollmentsData.some(e => e.subject_id === s.id || e.id === s.id));
          setEnrolledSubjects(enrolled);
      }

      setProgress({
        id: 'stats',
        user_id: profile.id,
        completed_videos: completedCount,
        total_watch_time: totalTime,
        progress_percentage: Math.min(percentage, 100), // Cap at 100
        updated_at: new Date().toISOString()
      });
    } catch (error) {
      console.error("Failed to load profile data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profile) return;

    setIsSaving(true);
    const { error } = await updateProfile(profile.id, formData);
    setIsSaving(false);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
      setIsEditDialogOpen(false);
      await refreshProfile();
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: 'Signed out',
      description: 'You have been signed out successfully',
    });
    navigate.push('/login');
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getLevel = (completed: number) => {
    if (completed >= 50) return "Master Scholar";
    if (completed >= 20) return "Advanced Learner";
    if (completed >= 5) return "Dedicated Student";
    return "Beginner";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pb-20">
      <PageMeta
        title="My Profile"
        description="Manage your HexaCore Classes account, track your learning progress, and update your professional bio."
        keywords="user profile, learning progress, account settings, HexaCore account"
      />

      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Contained Hero Header */}
        <div className="relative h-48 md:h-64 bg-slate-950 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3" />
        </div>

        <div className="relative z-10 -mt-24 md:-mt-32 px-2 md:px-8 space-y-8">

          {/* Profile Card */}
          <Card className="border border-slate-100 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2.5rem]">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row items-center md:items-end gap-6 p-6 md:p-8">
                <ProfilePhotoUpload profile={profile} refreshProfile={refreshProfile} />

                <div className="flex-1 text-center md:text-left space-y-1">
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    {profile?.full_name || profile?.username}
                  </h1>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 text-sm text-slate-500 font-medium">
                    <span>@{profile?.username}</span>
                    <span>•</span>
                    <span className="text-blue-600 dark:text-blue-400">{profile?.email}</span>
                  </div>
                  {profile?.bio && (
                    <p className="text-slate-600 dark:text-slate-300 max-w-2xl mt-2">
                      {profile.bio}
                    </p>
                  )}
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                  <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="flex-1 md:flex-none rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900">
                        <Edit className="w-4 h-4 mr-2" /> Edit Profile
                      </Button>
                    </DialogTrigger>
                    {/* Dialog Content (Same as before but styled) */}
                    <DialogContent className="rounded-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid gap-2">
                          <Label>Full Name</Label>
                          <Input value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Email</Label>
                          <Input value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Bio</Label>
                          <Textarea value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Phone</Label>
                          <Input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Date of Birth</Label>
                          <Input type="date" value={formData.date_of_birth} onChange={e => setFormData({ ...formData, date_of_birth: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Social Links</Label>
                          <div className="grid grid-cols-2 gap-2">
                            <Input placeholder="Facebook" value={formData.facebook_url} onChange={e => setFormData({ ...formData, facebook_url: e.target.value })} />
                            <Input placeholder="Twitter" value={formData.twitter_url} onChange={e => setFormData({ ...formData, twitter_url: e.target.value })} />
                            <Input placeholder="LinkedIn" value={formData.linkedin_url} onChange={e => setFormData({ ...formData, linkedin_url: e.target.value })} />
                            <Input placeholder="Instagram" value={formData.instagram_url} onChange={e => setFormData({ ...formData, instagram_url: e.target.value })} />
                          </div>
                        </div>

                        <Button onClick={handleSaveProfile} disabled={isSaving} className="w-full">
                          {isSaving ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="outline" className="flex-1 md:flex-none rounded-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/30 dark:hover:bg-red-900/20" onClick={handleSignOut}>
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Info Bar */}
              <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-800/20 px-6 py-4 md:px-8 md:py-5 flex flex-wrap gap-6 text-sm text-slate-600 dark:text-slate-400 font-medium">
                {profile?.date_of_birth && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {format(new Date(profile.date_of_birth), 'dd MMM yyyy')}
                  </div>
                )}
                {profile?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    {profile.phone}
                  </div>
                )}
                <div className="flex gap-4 ml-auto">
                  {profile?.facebook_url && <a href={profile.facebook_url} target="_blank" title="Facebook" aria-label="Facebook Profile" className="hover:text-blue-500 hover:-translate-y-0.5 transition-all text-slate-400"><Facebook className="w-4 h-4" /></a>}
                  {profile?.twitter_url && <a href={profile.twitter_url} target="_blank" title="Twitter" aria-label="Twitter Profile" className="hover:text-sky-500 hover:-translate-y-0.5 transition-all text-slate-400"><Twitter className="w-4 h-4" /></a>}
                  {profile?.linkedin_url && <a href={profile.linkedin_url} target="_blank" title="LinkedIn" aria-label="LinkedIn Profile" className="hover:text-blue-600 hover:-translate-y-0.5 transition-all text-slate-400"><Linkedin className="w-4 h-4" /></a>}
                  {profile?.instagram_url && <a href={profile.instagram_url} target="_blank" title="Instagram" aria-label="Instagram Profile" className="hover:text-pink-500 hover:-translate-y-0.5 transition-all text-slate-400"><Instagram className="w-4 h-4" /></a>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Learning Journey Section */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="md:col-span-2 border-0 shadow-lg bg-white/80 dark:bg-slate-900/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-white">
                  <Target className="w-6 h-6 text-blue-600" /> Learning Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : progress ? (
                  <div className="space-y-8">
                    {/* Main Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="text-slate-600 dark:text-slate-400">Overall Completion</span>
                        <span className="text-slate-900 dark:text-white">{progress.progress_percentage.toFixed(0)}%</span>
                      </div>
                      <Progress value={progress.progress_percentage} className="h-3 bg-slate-100 dark:bg-slate-800" />
                    </div>

                    {/* Stat Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 text-center">
                        <div className="w-10 h-10 mx-auto bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mb-2">
                          <Video className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{progress.completed_videos} <span className="text-sm font-normal text-slate-400">/ {totalVideos}</span></div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Videos</div>
                      </div>

                      <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800 text-center">
                        <div className="w-10 h-10 mx-auto bg-purple-100 dark:bg-purple-800 rounded-full flex items-center justify-center mb-2">
                          <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatTime(progress.total_watch_time)}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Watch Time</div>
                      </div>

                      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800 text-center sm:col-span-1 col-span-2">
                        <div className="w-10 h-10 mx-auto bg-amber-100 dark:bg-amber-800 rounded-full flex items-center justify-center mb-2">
                          <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1">{getLevel(progress.completed_videos)}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Current Level</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <p>Start watching videos to track your progress!</p>
                    <Button variant="link" className="text-blue-600 mt-2" onClick={() => navigate.push('/')}>Browse Courses</Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Achievements / Badges (Placeholder for future) */}
            <Card className="border-0 shadow-lg bg-gradient-to-b from-slate-900 to-slate-800 text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" /> Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <span className="text-xl">🚀</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Early Adopter</h4>
                      <p className="text-xs text-slate-400">Joined HexaCore journey</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10 opacity-50">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
                      <span className="text-xl grayscale">🎓</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Course Finisher</h4>
                      <p className="text-xs text-slate-400">Complete 1st Course</p>
                    </div>
                  </div>

                  <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-80">Next Goal</p>
                    <p className="font-bold">Watch 5 More Videos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dashboard Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-6 text-center space-y-2 rounded-3xl group hover:shadow-primary/10 transition-all">
              <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Video className="text-blue-600" size={28} />
              </div>
              <p className="text-3xl font-black">{studentStats?.enrolled_courses || 0}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Enrolled Courses</p>
            </Card>
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-6 text-center space-y-2 rounded-3xl group hover:shadow-primary/10 transition-all">
              <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <CheckCircle className="text-green-600" size={28} />
              </div>
              <p className="text-3xl font-black">{studentStats?.completed_lessons || 0}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Lessons Completed</p>
            </Card>
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-6 text-center space-y-2 rounded-3xl group hover:shadow-primary/10 transition-all">
              <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Trophy className="text-orange-600" size={28} />
              </div>
              <p className="text-3xl font-black">{studentStats?.avg_test_score || 0}%</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Avg. Test Score</p>
            </Card>
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-6 text-center space-y-2 rounded-3xl group hover:shadow-primary/10 transition-all">
              <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Star className="text-purple-600" size={28} />
              </div>
              <p className="text-3xl font-black">{studentStats?.active_streak || 0} Days</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Learning Streak</p>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="flex items-center gap-2">
                <Clock className="text-primary" size={24} /> Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[350px] overflow-y-auto scrollbar-thin">
                {isLoading ? (
                  [1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full" />)
                ) : recentActivity.length > 0 ? (
                  recentActivity.map((activity, idx) => (
                    <div key={idx} className="p-6 flex items-center gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                        {activity.type === 'video' ? <Video size={20} className="text-blue-500" /> : <BookOpen size={20} className="text-purple-500" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{activity.title}</p>
                        <p className="text-xs text-slate-500 font-medium">
                          {activity.type === 'video' ? 'Watched video' : 'Started course'} • {format(new Date(activity.timestamp), 'MMM dd, hh:mm a')}
                        </p>
                      </div>
                      <Badge variant="outline" className="rounded-lg text-[10px] font-black px-2 py-0.5 border-slate-200 dark:border-slate-700">
                        {activity.type?.toUpperCase() || 'ACTIVITY'}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center text-slate-500 font-medium">
                    No recent activity found. Start learning to see your progress here!
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Certificates & Awards Section */}
          <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="flex items-center gap-2">
                <Award className="text-emerald-500" size={24} /> Academic Certificates
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {certificates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Claimed Certificates */}
                  {certificates.map((cert: any) => {
                    const playlist = allPlaylists.find(p => p.id === cert.playlistId);
                    return (
                      <div key={cert.id} className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-2xl flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <h4 className="font-black text-slate-800">{playlist?.title || "Playlist Certificate"}</h4>
                          <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600">No: {cert.certificateNo || cert.certificate_no}</p>
                          <p className="text-xs text-slate-500 font-medium">Score: {cert.score}% • {cert.issuedAt || cert.issued_at ? new Date(cert.issuedAt || cert.issued_at).toLocaleDateString() : 'Invalid Date'}</p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="rounded-xl border-emerald-200 text-emerald-600 hover:bg-emerald-100 font-bold text-xs gap-1"
                          onClick={() => window.open(`/certificate?certNo=${cert.certificateNo || cert.certificate_no}`, '_blank')}
                        >
                          View
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 font-medium">
                  Enroll in certification courses and pass mock tests to view certificates here.
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
