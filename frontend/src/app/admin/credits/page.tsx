"use client";

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createCredit, deleteCredit, getCredits, updateCredit } from '@/services/api';
import type { Credit } from '@/types/types';
import { Plus, Edit, Trash2, ExternalLink, School, Youtube, Layout, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminCredits() {
    const [credits, setCredits] = useState<Credit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingCredit, setEditingCredit] = useState<Credit | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        type: 'youtube',
        logo_url: '',
        description: '',
        course_count: 0,
        link_url: '',
        badge_text: '',
        color_theme: 'from-blue-500 to-indigo-600'
    });

    useEffect(() => {
        loadCredits();
    }, []);

    const loadCredits = async () => {
        try {
            setIsLoading(true);
            const data = await getCredits();
            setCredits(data);
        } catch (error) {
            toast.error("Failed to load credits");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingCredit) {
                const { error } = await updateCredit(editingCredit.id, formData);
                if (error) throw error;
                toast.success("Partner updated successfully");
            } else {
                const { error } = await createCredit(formData);
                if (error) throw error;
                toast.success("Partner added successfully");
            }
            setIsDialogOpen(false);
            loadCredits();
            resetForm();
        } catch (error) {
            toast.error("Operation failed");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this partner?")) return;
        try {
            const { error } = await deleteCredit(id);
            if (error) throw error;
            toast.success("Partner deleted");
            loadCredits();
        } catch (error) {
            toast.error("Failed to delete partner");
        }
    };

    const openEdit = (credit: Credit) => {
        setEditingCredit(credit);
        setFormData({
            name: credit.name,
            type: credit.type,
            logo_url: credit.logo_url,
            description: credit.description,
            course_count: credit.course_count,
            link_url: credit.link_url,
            badge_text: credit.badge_text || '',
            color_theme: credit.color_theme || 'from-blue-500 to-indigo-600'
        });
        setIsDialogOpen(true);
    };

    const resetForm = () => {
        setEditingCredit(null);
        setFormData({
            name: '',
            type: 'youtube',
            logo_url: '',
            description: '',
            course_count: 0,
            link_url: '',
            badge_text: '',
            color_theme: 'from-blue-500 to-indigo-600'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Credits & Partners</h1>
                    <p className="text-muted-foreground">Manage the content partners displayed on the public credits page.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add Partner
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>{editingCredit ? 'Edit Partner' : 'Add New Partner'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="type">Type</Label>
                                <Select value={formData.type} onValueChange={(val) => setFormData({ ...formData, type: val })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="youtube">YouTube Channel</SelectItem>
                                        <SelectItem value="college">College/University</SelectItem>
                                        <SelectItem value="website">Website/Platform</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="logo">Logo URL</Label>
                                <Input id="logo" value={formData.logo_url} onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })} placeholder="https://..." />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="link">Link URL</Label>
                                <Input id="link" value={formData.link_url} onChange={(e) => setFormData({ ...formData, link_url: e.target.value })} placeholder="Channel or Website Link" required />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="desc">Description</Label>
                                <Input id="desc" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="courses">Course Count</Label>
                                    <Input id="courses" type="number" value={formData.course_count} onChange={(e) => setFormData({ ...formData, course_count: parseInt(e.target.value) })} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="badge">Badge Text (Optional)</Label>
                                    <Input id="badge" value={formData.badge_text} onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })} placeholder="e.g. Top Rated" />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">{editingCredit ? 'Update' : 'Save'}</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Partners Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {isLoading ? (
                    <div className="col-span-full text-center py-20 text-muted-foreground">Loading partners...</div>
                ) : credits.length === 0 ? (
                    <div className="col-span-full text-center py-20 border-2 border-dashed rounded-2xl text-muted-foreground flex justify-center items-center flex-col gap-4">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                            <Star className="w-8 h-8 text-slate-400" />
                        </div>
                        <p>No partners found. Add your first content partner!</p>
                        <Button onClick={() => setIsDialogOpen(true)} variant="outline">Add Partner</Button>
                    </div>
                ) : (
                    credits.map((credit) => (
                        <div key={credit.id} className="group relative bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
                            {/* Decorative background gradient */}
                            <div className={`h-24 w-full bg-gradient-to-br ${credit.color_theme || 'from-indigo-500 to-purple-600'} opacity-10 group-hover:opacity-20 transition-opacity absolute top-0 left-0`}></div>

                            <div className="p-6 relative z-10 flex-1 flex flex-col items-center text-center mt-2">
                                <div className="relative mb-4">
                                    <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white dark:border-slate-950 shadow-md bg-white">
                                        <img
                                            src={credit.logo_url}
                                            alt={credit.name}
                                            className="w-full h-full object-contain p-1"
                                            onError={(e) => (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(credit.name) + '&background=random&size=200'}
                                        />
                                    </div>
                                    <div className="absolute -bottom-2 -right-2 bg-white dark:bg-slate-900 rounded-full p-2 shadow-sm border border-slate-200 dark:border-slate-800">
                                        {credit.type === 'youtube' ? <Youtube className="w-4 h-4 text-red-500" /> :
                                            credit.type === 'college' ? <School className="w-4 h-4 text-blue-500" /> :
                                                <Layout className="w-4 h-4 text-green-500" />}
                                    </div>
                                </div>

                                <h3 className="font-bold text-lg leading-tight mb-2">{credit.name}</h3>
                                {credit.badge_text && (
                                    <span className="inline-flex bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-[10px] font-bold mb-3 tracking-wider uppercase">
                                        {credit.badge_text}
                                    </span>
                                )}

                                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 w-full flex-1">
                                    {credit.description || "Content partner and contributor."}
                                </p>

                                <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 w-full flex justify-between items-center text-sm">
                                    <div className="flex flex-col text-left">
                                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Courses</span>
                                        <span className="font-bold text-slate-700 dark:text-slate-300">{credit.course_count}</span>
                                    </div>
                                    <div className="flex flex-col text-right">
                                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Type</span>
                                        <span className="font-bold text-slate-700 dark:text-slate-300 capitalize">{credit.type}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 relative z-10 transition-colors">
                                <Button variant="outline" size="sm" onClick={() => window.open(credit.link_url, '_blank')} className="flex-1 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                    <ExternalLink className="w-4 h-4 mr-2" /> Visit
                                </Button>
                                <Button variant="outline" size="icon" onClick={() => openEdit(credit)} className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 dark:hover:bg-blue-900/20 transition-colors">
                                    <Edit className="w-4 h-4" />
                                </Button>
                                <Button variant="outline" size="icon" onClick={() => handleDelete(credit.id)} className="hover:bg-red-50 hover:text-red-600 hover:border-red-200 dark:hover:bg-red-900/20 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
