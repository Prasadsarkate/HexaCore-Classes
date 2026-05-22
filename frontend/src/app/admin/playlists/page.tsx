"use client";

import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus, Edit, Trash2, Video, PlayCircle, Sparkles, Award, IndianRupee, Link as LinkIcon, QrCode, Upload, Loader2 } from 'lucide-react';
import { getManagedPlaylists, createPlaylist, updatePlaylist, deletePlaylist, getSubjects, createSubject, toggleSubjectBundle, getInstructors, getAllInternships, Internship, saveOpsPaymentConfig, uploadPaymentQrCode, getPublicPaymentConfig } from '@/services/api';
import type { Playlist, Subject, CourseType } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function AdminPlaylists() {
  const { profile } = useAuth();
  const isSuperAdmin = profile?.role === 'super_admin';
  const navigate = useRouter();
  const { toast } = useToast();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [isTogglingBundle, setIsTogglingBundle] = useState(false);

  const handleToggleBundle = async () => {
    if (selectedSubject === 'all') return;
    const activeSubject = subjects.find(s => s.id === selectedSubject);
    if (!activeSubject) return;

    setIsTogglingBundle(true);
    const { error } = await toggleSubjectBundle(activeSubject.id);
    setIsTogglingBundle(false);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: activeSubject.show_as_course ? 'Removed from bundles' : 'Added to bundles' });
      loadData(); 
    }
  };



  const [formData, setFormData] = useState({
    subject_id: '',
    title: '',
    description: '',
    thumbnail_url: '',
    order_index: 0,
    is_active: true,
    course_type: 'free' as CourseType,
    price: 0,
    owner_user_id: '' as string,
    linked_internship_id: '',
    combo_price: 0,
  });

  // Payment Config State (shown in playlist form)
  const [paymentConfigData, setPaymentConfigData] = useState({
    upi_id: '', qr_image_url: '', payment_method: 'BOTH', bank_details: '', payment_instructions: ''
  });
  const [isUploadingQr, setIsUploadingQr] = useState(false);

  const [instructors, setInstructors] = useState<{ id: string; full_name?: string | null; username: string }[]>([]);

  // Subject creation state
  const [isSubjectDialogOpen, setIsSubjectDialogOpen] = useState(false);
  const [subjectFormData, setSubjectFormData] = useState({
    name: '',
    description: '',
    icon: '📂', // Default icon since field is hidden
    image_url: '',
    color: '#3b82f6',
    is_active: true,
  });

  useEffect(() => {
    if (!profile || (profile.role !== 'admin' && profile.role !== 'super_admin')) {
      navigate.push('/');
      return;
    }
    loadData();
    if (profile.role === 'super_admin') {
      getInstructors().then(setInstructors).catch(() => setInstructors([]));
    }
  }, [profile, navigate]);

  const loadData = async () => {
    setIsLoading(true);
    const [playlistsData, subjectsData, internshipsData] = await Promise.all([
      getManagedPlaylists(),
      getSubjects(),
      getAllInternships().catch(() => []) // Fallback if API fails
    ]);
    setPlaylists(playlistsData);
    setSubjects(subjectsData);
    setInternships(internshipsData);
    setIsLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.subject_id || !formData.thumbnail_url) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (formData.course_type === 'paid' && formData.price <= 0) {
      toast({
        title: 'Error',
        description: 'Set a price greater than 0 for paid courses',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    const playlistData: Record<string, unknown> = {
      subject_id: formData.subject_id,
      title: formData.title,
      description: formData.description,
      thumbnail_url: formData.thumbnail_url,
      order_index: formData.order_index,
      is_active: formData.is_active,
      pdf_count: 0,
      course_type: formData.course_type,
      price: formData.course_type === 'paid' ? formData.price : 0,
      linked_internship_id: formData.linked_internship_id || null,
      combo_price: formData.combo_price || 0,
      ...(isSuperAdmin && formData.owner_user_id ? { owner_user_id: formData.owner_user_id } : {}),
    };
    const result = editingPlaylist
      ? await updatePlaylist(editingPlaylist.id, playlistData)
      : await createPlaylist(playlistData);
    setIsSaving(false);

    if (result.error) {
      toast({
        title: 'Error',
        description: result.error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: editingPlaylist ? 'Playlist updated successfully' : 'Playlist created successfully',
      });

      // Auto-save PaymentConfig if course is paid and UPI/method set
      if (formData.course_type === 'paid') {
        try {
          const entityId = editingPlaylist ? editingPlaylist.id : (result as any)?.id;
          if (entityId) {
            await saveOpsPaymentConfig({
              entity_type: 'COURSE',
              entity_id: formData.subject_id,
              entity_name: formData.title,
              upi_id: paymentConfigData.upi_id,
              qr_image_url: paymentConfigData.qr_image_url,
              payment_method: paymentConfigData.payment_method,
              bank_details: paymentConfigData.bank_details,
              payment_instructions: paymentConfigData.payment_instructions,
              amount: formData.price,
              is_active: true,
            });
          }
        } catch (e) {
          console.error('Failed to save payment config', e);
        }
      }

      setIsDialogOpen(false);
      resetForm();
      loadData();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this playlist? All videos in this playlist will be unlinked.')) {
      return;
    }

    const { error } = await deletePlaylist(id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: 'Playlist deleted successfully',
      });
      loadData();
    }
  };

  const handleEdit = (playlist: Playlist) => {
    setEditingPlaylist(playlist);
    setFormData({
      subject_id: playlist.subject_id,
      title: playlist.title,
      description: playlist.description || '',
      thumbnail_url: playlist.thumbnail_url,
      order_index: playlist.order_index,
      is_active: playlist.is_active,
      course_type: (playlist.course_type as CourseType) || 'free',
      price: playlist.price ?? 0,
      owner_user_id: playlist.owner_user_id || '',
      linked_internship_id: playlist.linked_internship_id || '',
      combo_price: playlist.combo_price || 0,
    });
    // Fetch existing payment config for this subject
    if (playlist.course_type === 'paid' && playlist.subject_id) {
      getPublicPaymentConfig('COURSE', playlist.subject_id).then(cfg => {
        if (cfg?.found) {
          setPaymentConfigData({
            upi_id: cfg.upi_id || '', qr_image_url: cfg.qr_image_url || '',
            payment_method: cfg.payment_method || 'BOTH',
            bank_details: cfg.bank_details || '', payment_instructions: cfg.payment_instructions || ''
          });
        }
      }).catch(() => {});
    }
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingPlaylist(null);
    setFormData({
      subject_id: '',
      title: '',
      description: '',
      thumbnail_url: '',
      order_index: 0,
      is_active: true,
      course_type: 'free',
      price: 0,
      owner_user_id: '',
      linked_internship_id: '',
      combo_price: 0,
    });
    setPaymentConfigData({ upi_id: '', qr_image_url: '', payment_method: 'BOTH', bank_details: '', payment_instructions: '' });
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subjectFormData.name || !subjectFormData.icon || !subjectFormData.color) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    const { error } = await createSubject(subjectFormData);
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
        description: 'Subject created successfully',
      });
      setIsSubjectDialogOpen(false);
      setSubjectFormData({
        name: '',
        description: '',
        icon: '📂',
        image_url: '',
        color: '#3b82f6',
        is_active: true,
      });
      loadData();
    }
  };

  const handleManageVideos = (playlistId: string) => {
    navigate.push(`/admin/playlists/${playlistId}/videos`);
  };

  // --- VIEW 1: SUBJECTS GRID ---
  if (selectedSubject === 'all') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300">
        {/* Header */}
        <div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl">
          <div className="px-4 py-6">
            <div className="flex items-center gap-3 mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate.push('/admin')}
                className="text-white hover:bg-white/10"
              >
                <ArrowLeft size={20} strokeWidth={1.5} />
              </Button>
              <h1 className="text-2xl font-bold">Manage Courses</h1>
            </div>
            <p className="text-sm text-slate-400">
              Select a course to manage its playlists
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* Create Subject Button */}
          <Dialog open={isSubjectDialogOpen} onOpenChange={setIsSubjectDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto rounded-[1.25rem] shadow-xl bg-primary hover:bg-primary/90 text-white">
                <Sparkles size={20} strokeWidth={1.5} className="mr-2" />
                Create New Course / Subject
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[1.25rem] bg-slate-900 border-slate-800 text-white">
              <DialogHeader>
                <DialogTitle>Create New Course</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateSubject} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subject_name">Course Name *</Label>
                  <Input
                    id="subject_name"
                    value={subjectFormData.name}
                    onChange={(e) => setSubjectFormData({ ...subjectFormData, name: e.target.value })}
                    className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                    placeholder="e.g., Class 12 Physics"
                  />
                </div>

                <div className="hidden">
                  <Input value={subjectFormData.icon} onChange={() => { }} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject_image">Thumbnail URL (Optional)</Label>
                  <Input
                    id="subject_image"
                    value={subjectFormData.image_url}
                    onChange={(e) => setSubjectFormData({ ...subjectFormData, image_url: e.target.value })}
                    className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                    placeholder="https://example.com/cover.jpg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject_color">Theme Color *</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={subjectFormData.color}
                      onChange={(e) => setSubjectFormData({ ...subjectFormData, color: e.target.value })}
                      className="w-20 h-10 rounded-[1.25rem] bg-slate-800 border-slate-700"
                    />
                    <Input
                      value={subjectFormData.color}
                      onChange={(e) => setSubjectFormData({ ...subjectFormData, color: e.target.value })}
                      className="flex-1 rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject_description">Description</Label>
                  <Textarea
                    id="subject_description"
                    value={subjectFormData.description}
                    onChange={(e) => setSubjectFormData({ ...subjectFormData, description: e.target.value })}
                    className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                    rows={3}
                  />
                </div>

                <Button type="submit" className="w-full rounded-[1.25rem] bg-primary text-white hover:bg-primary/90" disabled={isSaving}>
                  {isSaving ? "Creating..." : "Create Course"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          {/* Subjects Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {subjects.map((subject) => (
                <button
                  key={subject.id}
                  onClick={() => setSelectedSubject(subject.id)}
                  className="group flex flex-col bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-slate-700 hover:bg-slate-900 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden text-left h-full hover:-translate-y-1"
                >
                  <style>{`
                    .subj-bg-${subject.id} { background-color: ${subject.color}; }
                  `}</style>
                  {/* Thumbnail */}
                  <div className="relative w-full aspect-video bg-slate-800 overflow-hidden">
                    {subject.image_url ? (
                      <img src={subject.image_url} alt={subject.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center opacity-20 subj-bg-${subject.id}`}>
                        <span className="text-4xl">📂</span>
                      </div>
                    )}
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white px-2 py-0.5 rounded text-xs">
                      {playlists.filter(p => p.subject_id === subject.id).length} Playlists
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-1">{subject.name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{subject.description || 'No description'}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- VIEW 2: PLAYLISTS FOR SELECTED SUBJECT ---
  const activeSubject = subjects.find(s => s.id === selectedSubject);
  const filteredPlaylists = playlists.filter(p => p.subject_id === selectedSubject);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300">
      {/* Header */}
      <div className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl text-white shadow-xl">
        <div className="px-4 py-6">
          <div className="flex items-center justify-between mb-2">
            <style>{`
              .active-subj-color { color: ${activeSubject?.color || '#fff'}; }
            `}</style>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSubject('all')}
                className="text-white hover:bg-white/10"
              >
                <ArrowLeft size={20} strokeWidth={1.5} />
              </Button>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <span className="active-subj-color">📂</span>
                {activeSubject?.name}
              </h1>
            </div>
            <Button 
              size="sm" 
              onClick={handleToggleBundle} 
              disabled={isTogglingBundle}
              className={`rounded-xl ${activeSubject?.show_as_course ? "bg-red-500 hover:bg-red-600" : "bg-amber-500 hover:bg-amber-600"} text-white font-bold shadow-lg`}
            >
              {isTogglingBundle ? "Updating..." : activeSubject?.show_as_course ? "Remove Bundle" : "Add as Bundle"}
            </Button>
          </div>
          <p className="text-sm text-gray-300">
            Manage playlists inside this course
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
        {/* Create Playlist Button (Auto-selects current subject) */}
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
          else if (!editingPlaylist && selectedSubject !== 'all') {
            // Pre-fill subject!
            setFormData(prev => ({ ...prev, subject_id: selectedSubject }));
          }
        }}>
          <DialogTrigger asChild>
            <Button className="w-full rounded-[1.25rem] bg-primary text-white hover:bg-primary/90">
              <Plus size={20} strokeWidth={1.5} className="mr-2" />
              Create New {activeSubject?.name} Playlist
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[1.25rem] bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPlaylist ? 'Edit Playlist' : 'Create New Playlist'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Hidden Subject Selection (Since we are inside one) or Disabled */}
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Select
                  value={formData.subject_id}
                  onValueChange={(value) => setFormData({ ...formData, subject_id: value })}
                  disabled={true} // Lock to current subject
                >
                  <SelectTrigger className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Playlist Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                  placeholder="e.g., Chapter 1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="thumbnail_url">Thumbnail URL *</Label>
                <Input
                  id="thumbnail_url"
                  value={formData.thumbnail_url}
                  onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
                  className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                  placeholder="https://example.com/thumbnail.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label>Course type</Label>
                <Select
                  value={formData.course_type}
                  onValueChange={(v) =>
                    setFormData({
                      ...formData,
                      course_type: v as CourseType,
                      price: v === 'free' ? 0 : formData.price,
                    })
                  }
                >
                  <SelectTrigger className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free — YouTube / import</SelectItem>
                    <SelectItem value="paid">Paid — Drive video URLs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.course_type === 'paid' && (
                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min={1}
                    step={1}
                    value={formData.price || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })
                    }
                    className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>
              )}

              {isSuperAdmin && (
                <div className="space-y-2">
                  <Label>Instructor owner</Label>
                  <Select
                    value={formData.owner_user_id || 'none'}
                    onValueChange={(v) =>
                      setFormData({ ...formData, owner_user_id: v === 'none' ? '' : v })
                    }
                  >
                    <SelectTrigger className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500">
                      <SelectValue placeholder="Who manages this playlist?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Platform only (Super Admin)</SelectItem>
                      {instructors.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.full_name || u.username}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-slate-500">
                    Instructors only see and edit playlists they own. Legacy playlists without an owner are Super Admin only.
                  </p>
                </div>
              )}

              {formData.course_type === 'paid' && (
                <div className="space-y-4 pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2 mb-2">
                    <IndianRupee size={18} className="text-emerald-400" />
                    <Label className="text-base text-white">Payment Settings</Label>
                  </div>

                  <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select
                      value={paymentConfigData.payment_method}
                      onValueChange={(v) => setPaymentConfigData({ ...paymentConfigData, payment_method: v })}
                    >
                      <SelectTrigger className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BOTH">Both (Razorpay + Manual)</SelectItem>
                        <SelectItem value="RAZORPAY">Razorpay Only (Auto)</SelectItem>
                        <SelectItem value="MANUAL">Manual Only</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-[11px] text-slate-500">Only the selected method will show to users during purchase.</p>
                  </div>

                  {(paymentConfigData.payment_method === 'MANUAL' || paymentConfigData.payment_method === 'BOTH') && (
                    <>
                      <div className="space-y-2">
                        <Label>UPI ID</Label>
                        <Input
                          value={paymentConfigData.upi_id}
                          onChange={(e) => setPaymentConfigData({ ...paymentConfigData, upi_id: e.target.value })}
                          className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                          placeholder="yourname@upi"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>QR Code Image</Label>
                        <div className="flex items-center gap-3">
                          {paymentConfigData.qr_image_url && (
                            <img src={paymentConfigData.qr_image_url} alt="QR" className="w-16 h-16 rounded-lg border border-slate-700 object-contain bg-white p-1" />
                          )}
                          <div className="flex-1">
                            <input type="file" accept="image/*" onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setIsUploadingQr(true);
                              try {
                                const result = await uploadPaymentQrCode(file);
                                setPaymentConfigData(prev => ({ ...prev, qr_image_url: result.url }));
                                toast({ title: 'QR uploaded!' });
                              } catch (err) {
                                toast({ title: 'Upload failed', variant: 'destructive' });
                              } finally {
                                setIsUploadingQr(false);
                              }
                            }}
                              className="w-full text-sm text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:bg-primary file:text-white file:font-bold file:text-xs cursor-pointer" />
                            {isUploadingQr && <p className="text-xs text-primary mt-1"><Loader2 size={12} className="inline animate-spin mr-1" />Uploading...</p>}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Bank Details (Optional)</Label>
                        <Textarea
                          value={paymentConfigData.bank_details}
                          onChange={(e) => setPaymentConfigData({ ...paymentConfigData, bank_details: e.target.value })}
                          className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                          rows={2}
                          placeholder="Bank Name, A/C No, IFSC..."
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              {formData.course_type === 'paid' && (
                <div className="space-y-4 pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2 mb-2">
                    <LinkIcon size={18} className="text-primary" />
                    <Label className="text-base text-white">Combo Offer Settings</Label>
                  </div>
                  <div className="space-y-2">
                    <Label>Linked Internship (Optional)</Label>
                    <Select
                      value={formData.linked_internship_id || 'none'}
                      onValueChange={(v) =>
                        setFormData({ ...formData, linked_internship_id: v === 'none' ? '' : v })
                      }
                    >
                      <SelectTrigger className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500">
                        <SelectValue placeholder="Select an internship to link" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None (Course Only)</SelectItem>
                        {internships.map((internship) => (
                          <SelectItem key={internship.id} value={internship.id}>
                            {internship.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.linked_internship_id && (
                    <div className="space-y-2">
                      <Label htmlFor="combo_price">Combo Price (Course + Internship) (₹) *</Label>
                      <Input
                        id="combo_price"
                        type="number"
                        min={1}
                        step={1}
                        value={formData.combo_price || ''}
                        onChange={(e) =>
                          setFormData({ ...formData, combo_price: parseFloat(e.target.value) || 0 })
                        }
                        className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="order_index">Display Order</Label>
                <Input
                  id="order_index"
                  type="number"
                  value={formData.order_index}
                  onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) || 0 })}
                  className="rounded-[1.25rem] bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <Button type="submit" className="w-full rounded-[1.25rem] bg-primary text-white hover:bg-primary/90" disabled={isSaving}>
                {isSaving ? 'Saving...' : editingPlaylist ? 'Update Playlist' : 'Create Playlist'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Playlists Grid for this Subject */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Skeleton className="h-48" />
          </div>
        ) : filteredPlaylists.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPlaylists.map((playlist) => (
              <Card key={playlist.id} className="bg-slate-900 border border-slate-800 shadow-xl shadow-black/20 hover:border-slate-700 transition-all rounded-[1.5rem] overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative w-full aspect-video bg-slate-800 overflow-hidden rounded-t-lg">
                    <img src={playlist.thumbnail_url} className="w-full h-full object-contain bg-black" alt={playlist.title} />
                    <span
                      className={`absolute top-2 left-2 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        (playlist.course_type || 'free') === 'paid'
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                          : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                      }`}
                    >
                      {(playlist.course_type || 'free') === 'paid' ? 'Paid' : 'Free'}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-1 line-clamp-1">{playlist.title}</h3>
                    {(playlist.course_type || 'free') === 'paid' && playlist.price > 0 && (
                      <p className="text-sm font-black text-amber-400 mb-2 flex items-center gap-0.5"><IndianRupee size={14} />{playlist.price}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {playlist.has_certificate && (
                        <span className="text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Award size={10} /> Certificate
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleManageVideos(playlist.id)} className="flex-1 rounded-xl">Videos</Button>
                      <Button size="sm" variant="outline" onClick={() => handleEdit(playlist)} className="rounded-xl"><Edit size={14} /></Button>
                      <Button size="sm" variant="outline" onClick={() => handleDelete(playlist.id)} className="rounded-xl text-red-500"><Trash2 size={14} /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400">No playlists in this course yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
