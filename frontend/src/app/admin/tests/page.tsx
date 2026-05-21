"use client";

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { getMockTests, createMockTest, updateMockTest, deleteMockTest, getMockTestById } from '@/services/api';
import { Plus, Edit, Trash2, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminTests() {
    const [tests, setTests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingTest, setEditingTest] = useState<any>(null);

    const [testForm, setTestForm] = useState({
        title: '',
        description: '',
        category: '',
        duration: 30,
        passingScore: 40,
        thumbnailUrl: '',
        questions: [] as any[]
    });

    useEffect(() => {
        loadTests();
    }, []);

    const loadTests = async () => {
        try {
            setIsLoading(true);
            const data = await getMockTests();
            setTests(data);
        } catch (error) {
            toast.error("Failed to load tests");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Transform snake_case back from the fields just in case, though we used camelCase mostly in this state
            const payload = {
                title: testForm.title,
                description: testForm.description,
                category: testForm.category,
                duration: testForm.duration,
                passing_score: testForm.passingScore,
                thumbnail_url: testForm.thumbnailUrl,
                questions: testForm.questions.map(q => ({
                    question_text: q.questionText,
                    options: JSON.stringify(q.options),
                    correct_option_index: q.correctOptionIndex,
                    explanation: q.explanation || ''
                }))
            };

            if (editingTest) {
                const { error } = await updateMockTest(editingTest.id, payload);
                if (error) throw error;
                toast.success("Test updated successfully");
            } else {
                const { error, test } = await createMockTest(payload);
                if (error) throw error;
                toast.success("Test created successfully");
            }
            setIsDialogOpen(false);
            loadTests();
            resetForm();
        } catch (error) {
            toast.error("Operation failed");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this test?")) return;
        try {
            const { error } = await deleteMockTest(id);
            if (error) throw error;
            toast.success("Test deleted");
            loadTests();
        } catch (error) {
            toast.error("Failed to delete test");
        }
    };

    const openEdit = async (testSummary: any) => {
        setIsLoading(true);
        try {
            // Fetch full test details including questions
            const { test, questions } = await getMockTestById(testSummary.id);
            if (!test) throw new Error("Load failed");

            setEditingTest(test);
            setTestForm({
                title: test.title || '',
                description: test.description || '',
                category: test.category || '',
                duration: test.duration || 30,
                passingScore: test.passingScore || 40,
                thumbnailUrl: test.thumbnailUrl || test.thumbnail_url || '',
                questions: questions ? questions.map((q: any) => ({
                    ...q,
                    options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
                })) : []
            });
            setIsDialogOpen(true);
        } catch (e) {
            toast.error("Failed to fetch full test details");
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setEditingTest(null);
        setTestForm({
            title: '',
            description: '',
            category: '',
            duration: 30,
            passingScore: 40,
            thumbnailUrl: '',
            questions: []
        });
    };

    const addQuestion = () => {
        setTestForm(prev => ({
            ...prev,
            questions: [
                ...prev.questions,
                { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0, explanation: '' }
            ]
        }));
    };

    const updateQuestion = (qIndex: number, field: string, value: any) => {
        setTestForm(prev => {
            const newQ = [...prev.questions];
            newQ[qIndex] = { ...newQ[qIndex], [field]: value };
            return { ...prev, questions: newQ };
        });
    };

    const updateOption = (qIndex: number, oIndex: number, value: string) => {
        setTestForm(prev => {
            const newQ = [...prev.questions];
            const newOptions = [...newQ[qIndex].options];
            newOptions[oIndex] = value;
            newQ[qIndex] = { ...newQ[qIndex], options: newOptions };
            return { ...prev, questions: newQ };
        });
    };

    const removeQuestion = (qIndex: number) => {
        setTestForm(prev => ({
            ...prev,
            questions: prev.questions.filter((_, idx) => idx !== qIndex)
        }));
    };

    return (
        <div className="space-y-6 pb-20">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Mock Tests</h1>
                    <p className="text-muted-foreground">Manage practice tests and mock exams.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add Test
                        </Button>
                    </DialogTrigger>

                    {/* The Dialog Content itself needs a max-height and scrolling because tests can be large */}
                    <DialogContent className="sm:max-w-[700px] h-[90vh] flex flex-col p-0">
                        <DialogHeader className="p-6 pb-2 border-b shrink-0">
                            <DialogTitle>{editingTest ? 'Edit Test' : 'Add New Test'}</DialogTitle>
                        </DialogHeader>

                        <div className="flex-1 overflow-y-auto p-6">
                            <form id="test-form" onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Details */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-lg">Basic Details</h3>
                                    <div className="grid gap-2">
                                        <Label>Title</Label>
                                        <Input value={testForm.title} onChange={(e) => setTestForm({ ...testForm, title: e.target.value })} required />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label>Category</Label>
                                            <Input value={testForm.category} onChange={(e) => setTestForm({ ...testForm, category: e.target.value })} required placeholder="e.g. NEET, JEE" />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label>Duration (mins)</Label>
                                            <Input type="number" value={testForm.duration} onChange={(e) => setTestForm({ ...testForm, duration: parseInt(e.target.value) })} required />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label>Passing Score (%)</Label>
                                            <Input type="number" value={testForm.passingScore} onChange={(e) => setTestForm({ ...testForm, passingScore: parseInt(e.target.value) })} required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label>Thumbnail URL (Optional)</Label>
                                            <Input value={testForm.thumbnailUrl} onChange={(e) => setTestForm({ ...testForm, thumbnailUrl: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Description</Label>
                                        <Textarea value={testForm.description} onChange={(e) => setTestForm({ ...testForm, description: e.target.value })} rows={3} />
                                    </div>
                                </div>

                                <hr className="border-slate-200" />

                                {/* Questions Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-semibold text-lg flex items-center gap-2">
                                            Questions
                                            <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">{testForm.questions.length}</span>
                                        </h3>
                                        <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
                                            <Plus className="mr-2 h-4 w-4" /> Add Question
                                        </Button>
                                    </div>

                                    {testForm.questions.length === 0 && (
                                        <div className="text-center py-8 text-slate-500 border-2 border-dashed rounded-xl">
                                            No questions added yet. Click "Add Question" to start.
                                        </div>
                                    )}

                                    {testForm.questions.map((q, qIndex) => (
                                        <div key={qIndex} className="p-4 border rounded-xl bg-slate-50 space-y-4 relative">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="absolute top-2 right-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                                                onClick={() => removeQuestion(qIndex)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>

                                            <div className="grid gap-2 pr-8">
                                                <Label>Question {qIndex + 1}</Label>
                                                <Textarea value={q.questionText} onChange={(e) => updateQuestion(qIndex, 'questionText', e.target.value)} required rows={2} />
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Options & Correct Answer</Label>
                                                {q.options.map((opt: string, oIndex: number) => (
                                                    <div key={oIndex} className="flex items-center gap-3">
                                                        <Input
                                                            value={opt}
                                                            onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                                                            required
                                                            placeholder={`Option ${oIndex + 1}`}
                                                            className="flex-1"
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant={q.correctOptionIndex === oIndex ? 'default' : 'outline'}
                                                            className="w-28 shrink-0"
                                                            onClick={() => updateQuestion(qIndex, 'correctOptionIndex', oIndex)}
                                                        >
                                                            {q.correctOptionIndex === oIndex ? <><CheckCircle className="w-4 h-4 mr-1" /> Correct</> : "Mark Correct"}
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="grid gap-2">
                                                <Label className="text-muted-foreground text-xs">Explanation (Optional)</Label>
                                                <Input value={q.explanation} onChange={(e) => updateQuestion(qIndex, 'explanation', e.target.value)} placeholder="Why is this correct?" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </form>
                        </div>

                        <DialogFooter className="p-6 pt-4 border-t shrink-0">
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                            <Button form="test-form" type="submit">{editingTest ? 'Update Test' : 'Save Test'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="border rounded-lg bg-card overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Test Name</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Questions / Duration</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && tests.length === 0 ? (
                            <TableRow><TableCell colSpan={4} className="text-center py-8">Loading...</TableCell></TableRow>
                        ) : tests.length === 0 ? (
                            <TableRow><TableCell colSpan={4} className="text-center py-8">No tests found. Add your first mock test!</TableCell></TableRow>
                        ) : (
                            tests.map((test) => (
                                <TableRow key={test.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-3">
                                            {test.thumbnailUrl || test.thumbnail_url ? (
                                                <img src={test.thumbnailUrl || test.thumbnail_url} alt="" className="w-10 h-10 rounded object-cover" />
                                            ) : (
                                                <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-slate-400" /></div>
                                            )}
                                            <div>
                                                <p>{test.title}</p>
                                                <p className="text-xs text-muted-foreground line-clamp-1 max-w-[300px]">{test.description}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-semibold">{test.category}</span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col text-sm text-muted-foreground space-y-1">
                                            <span>{test.totalQuestions || test.total_questions || 0} Questions</span>
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {test.duration} mins</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(test)}>
                                                <Edit className="w-4 h-4 text-blue-500" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(test.id)}>
                                                <Trash2 className="w-4 h-4 text-red-500" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
