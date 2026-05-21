"use client";

import { useState, useEffect } from 'react';
import { getInterviewQuestions, createInterviewQuestion, updateInterviewQuestion, deleteInterviewQuestion } from '@/services/api';
import type { InterviewQuestion } from '@/types/types';
import { Plus, Edit2, Trash2, Save, X, Search, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export default function AdminInterviewPrep() {
    const { user, token } = useAuth();
    const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState<Partial<InterviewQuestion>>({});

    useEffect(() => {
        if (!user) return;
        loadData();
    }, [user]);

    const loadData = async () => {
        try {
            const data = await getInterviewQuestions();
            setQuestions(data);
        } catch (error) {
            console.error("Failed to load questions", error);
            toast({ title: "Error", description: "Failed to load questions", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!token) return;
        try {
            if (currentQuestion.id) {
                await updateInterviewQuestion(currentQuestion.id, currentQuestion, token);
                toast({ title: "Success", description: "Question updated successfully" });
            } else {
                await createInterviewQuestion(currentQuestion, token);
                toast({ title: "Success", description: "Question created successfully" });
            }
            setIsEditing(false);
            setCurrentQuestion({});
            loadData();
        } catch (error) {
            console.error("Failed to save question", error);
            toast({ title: "Error", description: "Failed to save question", variant: "destructive" });
        }
    };

    const handleDelete = async (id: string) => {
        if (!token || !confirm("Are you sure you want to delete this question?")) return;
        try {
            await deleteInterviewQuestion(id, token);
            toast({ title: "Success", description: "Question deleted successfully" });
            loadData();
        } catch (error) {
            console.error("Failed to delete", error);
            toast({ title: "Error", description: "Failed to delete question", variant: "destructive" });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white">Interview Questions</h1>
                    <p className="text-slate-400">Manage technical interview questions and answers.</p>
                </div>
                <Button onClick={() => { setCurrentQuestion({ difficulty: 'Beginner', is_premium: false }); setIsEditing(true); }} className="bg-primary hover:bg-primary/90 text-white font-bold h-11 px-6 rounded-xl">
                    <Plus className="mr-2" size={18} /> Add Question
                </Button>
            </div>

            {isEditing && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-white">{currentQuestion.id ? 'Edit' : 'Add'} Question</h2>
                        <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white">
                            <X size={20} />
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Question</label>
                            <Input 
                                value={currentQuestion.question || ''} 
                                onChange={e => setCurrentQuestion({...currentQuestion, question: e.target.value})} 
                                className="bg-slate-950/50 border-slate-800 text-white" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Topic</label>
                            <Input 
                                value={currentQuestion.topic || ''} 
                                onChange={e => setCurrentQuestion({...currentQuestion, topic: e.target.value})} 
                                placeholder="e.g. React, Java, DSA"
                                className="bg-slate-950/50 border-slate-800 text-white" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300">Difficulty</label>
                            <select 
                                value={currentQuestion.difficulty || 'Beginner'}
                                onChange={e => setCurrentQuestion({...currentQuestion, difficulty: e.target.value})}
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
                                    checked={currentQuestion.is_premium || false}
                                    onChange={e => setCurrentQuestion({...currentQuestion, is_premium: e.target.checked})}
                                />
                                Premium Only
                            </label>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold text-slate-300">Answer (HTML supported)</label>
                            <Textarea 
                                value={currentQuestion.answer || ''} 
                                onChange={e => setCurrentQuestion({...currentQuestion, answer: e.target.value})} 
                                rows={6}
                                className="bg-slate-950/50 border-slate-800 text-white font-mono text-sm" 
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
                {questions.map((q) => (
                    <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-[10px] uppercase font-black tracking-wider border-slate-700 text-slate-400 bg-slate-950">{q.topic}</Badge>
                                <Badge variant="outline" className="text-[10px] uppercase font-black tracking-wider border-slate-700 text-slate-400 bg-slate-950">{q.difficulty}</Badge>
                                {q.is_premium && <Badge className="bg-purple-500/10 text-purple-400 border-0 text-[10px] font-bold">Premium</Badge>}
                            </div>
                            <h3 className="font-bold text-lg text-white">{q.question}</h3>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Button variant="outline" size="sm" onClick={() => { setCurrentQuestion(q); setIsEditing(true); }} className="border-slate-700 hover:bg-slate-800">
                                <Edit2 size={14} className="mr-2" /> Edit
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleDelete(q.id)} className="bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border-0">
                                <Trash2 size={14} className="mr-2" /> Delete
                            </Button>
                        </div>
                    </div>
                ))}
                {!loading && questions.length === 0 && (
                    <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
                        <ShieldAlert className="mx-auto w-12 h-12 text-slate-600 mb-3" />
                        <p className="text-slate-400 font-medium">No questions found</p>
                    </div>
                )}
            </div>
        </div>
    );
}
