"use client";

import { useState, useEffect } from 'react';
import { getProjects, createProject, updateProject, deleteProject } from '@/services/api';
import type { Project } from '@/types/types';
import { Plus, Edit2, Trash2, Save, X, Search, Layers, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export default function AdminProjects() {
    const { user, token } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentProject, setCurrentProject] = useState<Partial<Project>>({});

    useEffect(() => {
        if (!user) return;
        loadData();
    }, [user]);

    const loadData = async () => {
        try {
            const data = await getProjects();
            setProjects(data);
        } catch (error) {
            console.error("Failed to load projects", error);
            toast({ title: "Error", description: "Failed to load projects", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!token) return;
        try {
            if (currentProject.id) {
                await updateProject(currentProject.id, currentProject, token);
                toast({ title: "Success", description: "Project updated successfully" });
            } else {
                await createProject(currentProject, token);
                toast({ title: "Success", description: "Project created successfully" });
            }
            setIsEditing(false);
            setCurrentProject({});
            loadData();
        } catch (error) {
            console.error("Failed to save project", error);
            toast({ title: "Error", description: "Failed to save project", variant: "destructive" });
        }
    };

    const handleDelete = async (id: string) => {
        if (!token || !confirm("Are you sure you want to delete this project?")) return;
        try {
            await deleteProject(id, token);
            toast({ title: "Success", description: "Project deleted successfully" });
            loadData();
        } catch (error) {
            console.error("Failed to delete", error);
            toast({ title: "Error", description: "Failed to delete project", variant: "destructive" });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white">Projects Portfolio</h1>
                    <p className="text-slate-400">Manage hands-on projects for students.</p>
                </div>
                <Button onClick={() => { setCurrentProject({ difficulty: 'Beginner', is_premium: true }); setIsEditing(true); }} className="bg-primary hover:bg-primary/90 text-white font-bold h-11 px-6 rounded-xl">
                    <Plus className="mr-2" size={18} /> Add Project
                </Button>
            </div>

            {isEditing && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-white">{currentProject.id ? 'Edit' : 'Add'} Project</h2>
                        <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white">
                            <X size={20} />
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Title</label>
                            <Input 
                                value={currentProject.title || ''} 
                                onChange={e => setCurrentProject({...currentProject, title: e.target.value})} 
                                className="bg-slate-950/50 border-slate-800 text-white" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Tech Stack (comma separated)</label>
                            <Input 
                                value={currentProject.techStack || ''} 
                                onChange={e => setCurrentProject({...currentProject, techStack: e.target.value})} 
                                placeholder="e.g. React, Node.js, MongoDB"
                                className="bg-slate-950/50 border-slate-800 text-white" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Difficulty</label>
                            <select 
                                value={currentProject.difficulty || 'Beginner'}
                                onChange={e => setCurrentProject({...currentProject, difficulty: e.target.value})}
                                className="w-full h-10 px-3 rounded-md bg-slate-950/50 border border-slate-800 text-white"
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                                <input 
                                    type="checkbox" 
                                    checked={currentProject.is_premium ?? true}
                                    onChange={e => setCurrentProject({...currentProject, is_premium: e.target.checked})}
                                />
                                Premium Only
                            </label>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold text-slate-300">Description</label>
                            <Textarea 
                                value={currentProject.description || ''} 
                                onChange={e => setCurrentProject({...currentProject, description: e.target.value})} 
                                rows={4}
                                className="bg-slate-950/50 border-slate-800 text-white text-sm" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Source Code URL (Github)</label>
                            <Input 
                                value={currentProject.sourceCodeUrl || ''} 
                                onChange={e => setCurrentProject({...currentProject, sourceCodeUrl: e.target.value})} 
                                className="bg-slate-950/50 border-slate-800 text-white" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Live Demo URL</label>
                            <Input 
                                value={currentProject.liveDemoUrl || ''} 
                                onChange={e => setCurrentProject({...currentProject, liveDemoUrl: e.target.value})} 
                                className="bg-slate-950/50 border-slate-800 text-white" 
                            />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold text-slate-300">Thumbnail URL</label>
                            <Input 
                                value={currentProject.thumbnailUrl || ''} 
                                onChange={e => setCurrentProject({...currentProject, thumbnailUrl: e.target.value})} 
                                className="bg-slate-950/50 border-slate-800 text-white" 
                            />
                        </div>
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setIsEditing(false)} className="border-slate-700 text-slate-300 hover:bg-slate-800 h-10 px-6 rounded-xl">Cancel</Button>
                        <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 text-white font-bold h-10 px-6 rounded-xl">
                            <Save className="mr-2" size={16} /> Save
                        </Button>
                    </div>
                </div>
            )}

            <div className="grid gap-4">
                {projects.map((p) => (
                    <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-[10px] uppercase font-black tracking-wider border-slate-700 text-slate-400 bg-slate-950">{p.difficulty}</Badge>
                                {p.is_premium && <Badge className="bg-purple-500/10 text-purple-400 border-0 text-[10px] font-bold">Premium</Badge>}
                            </div>
                            <h3 className="font-bold text-lg text-white">{p.title}</h3>
                            <p className="text-xs text-slate-500 max-w-xl line-clamp-1">{p.description}</p>
                            <div className="flex items-center gap-4 text-xs text-slate-400">
                                {p.sourceCodeUrl && <span className="flex items-center"><LinkIcon size={12} className="mr-1" /> Code</span>}
                                {p.liveDemoUrl && <span className="flex items-center"><LinkIcon size={12} className="mr-1" /> Demo</span>}
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Button variant="outline" size="sm" onClick={() => { setCurrentProject(p); setIsEditing(true); }} className="border-slate-700 hover:bg-slate-800">
                                <Edit2 size={14} className="mr-2" /> Edit
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)} className="bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border-0">
                                <Trash2 size={14} className="mr-2" /> Delete
                            </Button>
                        </div>
                    </div>
                ))}
                {!loading && projects.length === 0 && (
                    <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
                        <Layers className="mx-auto w-12 h-12 text-slate-600 mb-3" />
                        <p className="text-slate-400 font-medium">No projects found</p>
                    </div>
                )}
            </div>
        </div>
    );
}
