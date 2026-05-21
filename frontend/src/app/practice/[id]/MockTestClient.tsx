"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Clock, ChevronLeft, ChevronRight, CheckCircle, XCircle, Info, BarChart3, RotateCcw, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getMockTestById, submitMockTest } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { MockTest, Question, TestResult } from '@/types/types';

export default function MockTestClient() {
    const params = useParams();
    const id = params?.id as string;
    const router = useRouter();
    const { user } = useAuth();
    const [test, setTest] = useState<MockTest | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [status, setStatus] = useState<'intro' | 'active' | 'submitting' | 'result'>('intro');
    const [result, setResult] = useState<TestResult | null>(null);
    const [reviewMode, setReviewMode] = useState(false);
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const searchParams = new URLSearchParams(window.location.search);
            if (searchParams.get('review') === 'true') {
                setReviewMode(true);
                // fake results just to render reviewMode setups Loaded
                setStatus('result');
                setResult({ id: 'historic', user_id: '1', test_id: id, score: 0, total_questions: 0, correct_answers: 0, percentage: 0, completed_at: '' });
            }
        }
    }, [id]);

    const getValidId = () => {
        let activeId = id;
        const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (activeId === 'id' && typeof window !== 'undefined') {
          const parts = window.location.pathname.split('/');
          const practiceIdx = parts.indexOf('practice');
          if (practiceIdx !== -1 && parts[practiceIdx + 1]) {
            activeId = parts[practiceIdx + 1];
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
        const loadData = async () => {
            const activeId = getValidId();
            if (!activeId || activeId === 'id') return;
            try {
                setLoading(true);
                const data = await getMockTestById(activeId);
                setTest(data.test);
                setQuestions(data.questions);
                setTimeLeft(data.test.duration * 60);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleSubmit = useCallback(async () => {
        if (!test || !user) return;
        setStatus('submitting');

        let correctCount = 0;
        questions.forEach(q => {
            if (answers[q.id] === q.correct_option_index) {
                correctCount++;
            }
        });

        const score = (correctCount / questions.length) * 100;

        try {
            const resultData = await submitMockTest({
                user_id: user.id,
                test_id: test.id,
                score: score,
                total_questions: questions.length,
                correct_answers: correctCount
            });
            setResult(resultData);
            setStatus('result');
        } catch (err) {
            console.error("Submission failed:", err);
            setResult({
                id: 'temp',
                user_id: user.id,
                test_id: test.id,
                score: score,
                total_questions: questions.length,
                correct_answers: correctCount,
                percentage: score,
                completed_at: new Date().toISOString()
            });
            setStatus('result');
        }
    }, [test, user, questions, answers]);

    useEffect(() => {
        if (status === 'active' && timeLeft > 0) {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [status, timeLeft, handleSubmit]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) return <div className="p-20 text-center">Loading test environment...</div>;
    if (!test) return <div className="p-20 text-center">Test not found.</div>;

    if (status === 'intro') {
        return (
            <div className="max-w-3xl mx-auto px-4 py-12">
                <Card className="border-0 shadow-2xl rounded-[2.5rem] overflow-hidden">
                    <div className="bg-primary p-12 text-center space-y-4">
                        <Badge className="bg-white/20 text-white border-0 px-4 py-1 font-black">TEST INSTRUCTIONS</Badge>
                        <h1 className="text-4xl font-black text-white">{test.title}</h1>
                        <p className="text-primary-foreground opacity-80 font-medium">{test.description}</p>
                    </div>
                    <CardContent className="p-10 space-y-8">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="p-6 bg-slate-50 rounded-3xl space-y-1">
                                <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Questions</p>
                                <p className="text-2xl font-black">{questions.length}</p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-3xl space-y-1">
                                <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Duration</p>
                                <p className="text-2xl font-black">{test.duration} Minutes</p>
                            </div>
                        </div>
                        <Button
                            className="w-full h-14 rounded-2xl font-black text-lg"
                            onClick={() => setStatus('active')}
                        >
                            Start Test Now
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

        if (status === 'result' && result) {
        const isPassed = result.score >= test.passing_score;
        
        if (reviewMode) {
            return (
                <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
                    <div className="flex items-center justify-between mb-4">
                        <Button variant="outline" className="rounded-xl flex items-center gap-2" onClick={() => setReviewMode(false)}>
                            <ChevronLeft size={16} /> Back to Result
                        </Button>
                        <Badge className={`${isPassed ? 'bg-green-500' : 'bg-red-500'} text-white border-0 px-4 py-1 font-black`}>
                            {isPassed ? 'PASSED' : 'FAILED'} ({result.score.toFixed(1)}%)
                        </Badge>
                    </div>

                    <div className="space-y-6">
                        {questions.filter(q => answers[q.id] !== undefined).length === 0 ? (
                            <div className="p-12 text-center text-slate-400 font-bold bg-white rounded-3xl border border-slate-100 shadow-sm">
                                <Info size={40} className="mx-auto mb-4 text-slate-300" />
                                No questions were attempted during this test.
                            </div>
                        ) : (
                            questions.filter(q => answers[q.id] !== undefined).map((q) => {
                                const qIdx = questions.indexOf(q);
                                const userAnswer = answers[q.id];
                                const isCorrect = userAnswer === q.correct_option_index;
                                return (
                                    <Card key={q.id} className="p-6 bg-white rounded-3xl border border-slate-100 shadow-xl space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Badge className={`${isCorrect ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'} border-0 px-3 py-1 font-black text-xs`}>
                                            Question {qIdx + 1} • {isCorrect ? 'Correct' : 'Incorrect'}
                                        </Badge>
                                    </div>
                                    <h3 className="font-bold text-lg text-slate-800">{q.question_text}</h3>
                                    <div className="space-y-3">
                                        {q.options.map((option, optIdx) => {
                                            const isUserPick = userAnswer === optIdx;
                                            const isCorrectPick = optIdx === q.correct_option_index;
                                            
                                            let borderClass = "border-slate-100";
                                            let bgClass = "bg-white";

                                            if (isCorrectPick) {
                                                borderClass = "border-green-500 bg-green-50/50";
                                            } else if (isUserPick && !isCorrect) {
                                                borderClass = "border-red-500 bg-red-50/50";
                                            }

                                            return (
                                                <div key={optIdx} className={`p-4 rounded-2xl border-2 ${borderClass} ${bgClass} font-semibold text-sm flex items-center justify-between`}>
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isCorrectPick ? 'bg-green-500 text-white' : isUserPick && !isCorrect ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                            {String.fromCharCode(65 + optIdx)}
                                                        </div>
                                                        <span className="text-slate-700">{option}</span>
                                                    </div>
                                                    {isCorrectPick && <CheckCircle className="text-green-500" size={18} fill="none" />}
                                                    {isUserPick && !isCorrect && <XCircle className="text-red-500" size={18} fill="none" />}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </Card>
                            )
                        })
                        )}
                    </div>
                </div>
            );
        }

        return (
            <div className="max-w-3xl mx-auto px-4 py-12">
                <Card className="border-0 shadow-2xl rounded-[3rem] overflow-hidden">
                    <div className={`p-12 text-center space-y-4 ${isPassed ? 'bg-green-500' : 'bg-red-500'}`}>
                        {isPassed ? <CheckCircle className="mx-auto text-white" size={64} /> : <XCircle className="mx-auto text-white" size={64} />}
                        <h1 className="text-4xl font-black text-white">{isPassed ? 'Test Passed!' : 'Test Failed'}</h1>
                    </div>
                    <CardContent className="p-12 space-y-10 text-center">
                        <div className="grid grid-cols-3 gap-8">
                            <div>
                                <p className="text-sm font-black text-slate-400">Score</p>
                                <p className="text-3xl font-black">{result.score.toFixed(1)}%</p>
                            </div>
                            <div className="border-x">
                                <p className="text-sm font-black text-slate-400">Correct</p>
                                <p className="text-3xl font-black text-green-500">{result.correct_answers}</p>
                            </div>
                            <div>
                                <p className="text-sm font-black text-slate-400">Total</p>
                                <p className="text-3xl font-black">{result.total_questions}</p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3">
                            <Button className="w-full font-black rounded-xl h-12 bg-indigo-500 hover:bg-indigo-600 flex items-center gap-2 justify-center" onClick={() => setReviewMode(true)}>
                                <Info size={18} /> Review Answers
                            </Button>
                            <div className="flex gap-4">
                                <Button variant="outline" className="flex-1 rounded-xl h-12" onClick={() => router.push('/practice')}>Home</Button>
                                <Button className="flex-1 rounded-xl h-12" onClick={() => window.location.reload()}>Retake Test</Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const currentQuestion = questions[currentIdx];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <div className="bg-white border-b px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={() => router.back()}><ChevronLeft /></Button>
                <div className="flex items-center gap-3 px-6 py-2 rounded-full font-black bg-slate-100">
                    <Clock size={18} />
                    <span>{formatTime(timeLeft)}</span>
                </div>
                <Button className="bg-red-500 hover:bg-red-600" onClick={handleSubmit}>Submit</Button>
            </div>

            <div className="max-w-7xl mx-auto w-full flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-6">
                    <Card className="rounded-3xl overflow-hidden min-h-[500px] flex flex-col">
                        <div className="p-8 border-b bg-slate-50/50 flex items-center justify-between">
                            <Badge className="bg-primary/10 text-primary">QUESTION {currentIdx + 1} OF {questions.length}</Badge>
                        </div>
                        <CardContent className="p-8 sm:p-12 flex-1 flex flex-col justify-between">
                            <div className="space-y-8 text-center sm:text-left">
                                <h3 className="text-xl sm:text-2xl font-black">{currentQuestion.question_text}</h3>
                                <div className="space-y-4">
                                    {currentQuestion.options.map((option, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion.id]: idx }))}
                                            className={`w-full p-6 rounded-2xl border-2 text-left font-bold transition-all flex items-center gap-4 ${answers[currentQuestion.id] === idx ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white'}`}
                                        >
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${answers[currentQuestion.id] === idx ? 'bg-primary text-white' : 'bg-slate-100'}`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="pt-10 flex items-center justify-between">
                                <Button variant="outline" disabled={currentIdx === 0} onClick={() => setCurrentIdx(prev => prev - 1)}>Previous</Button>
                                <Button disabled={currentIdx === questions.length - 1} onClick={() => setCurrentIdx(prev => prev + 1)}>Next</Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-4">
                    <Card className="p-8 space-y-6 rounded-3xl">
                        <h4 className="font-black text-sm text-slate-400">Palette</h4>
                        <div className="grid grid-cols-5 gap-3">
                            {questions.map((q, idx) => (
                                <button
                                    key={q.id}
                                    onClick={() => setCurrentIdx(idx)}
                                    className={`aspect-square rounded-xl flex items-center justify-center font-bold border-2 ${currentIdx === idx ? 'border-primary bg-primary text-white' : answers[q.id] !== undefined ? 'bg-green-50 text-green-600' : 'bg-slate-50'}`}
                                >
                                    {idx + 1}
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
