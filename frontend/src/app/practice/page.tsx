"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Target, Clock, BookOpen, Award, CheckCircle2, ChevronRight, Search, Filter } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getMockTests, getMyAttemptedTestIds } from '@/services/api';
import type { MockTest } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';

export default function Practice() {
    const router = useRouter();
    const { user } = useAuth();
    const [tests, setTests] = useState<MockTest[]>([]);
    const [attemptedTestIds, setAttemptedTestIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const data = await getMockTests();
                setTests(data);

                if (user) {
                    const attempts = await getMyAttemptedTestIds();
                    setAttemptedTestIds(attempts || []);
                }
            } catch (err) {
                console.error("Failed to load tests:", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    const categories = ['All', 'Full Test', 'Topic Test', 'Weekly Quiz', 'Previous Year'];

    const filteredTests = tests.filter(test => {
        const matchesSearch = test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            test.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'All' || test.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
            {/* Header */}
            <div className="relative rounded-[3rem] bg-indigo-600 p-8 sm:p-16 overflow-hidden text-white">
                <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 space-y-6 max-w-2xl text-center sm:text-left mx-auto sm:mx-0">
                    <Badge className="bg-white/20 text-white border-0 font-black tracking-widest px-4 py-1">PRACTICE AREA</Badge>
                    <h1 className="text-4xl sm:text-6xl font-black leading-tight"> Master your skills with <span className="text-yellow-400 italic">Mock Tests</span></h1>
                    <p className="text-lg text-indigo-100 font-medium">
                        Sharpen your knowledge with our curated collection of mock tests, topic-wise quizzes, and previous year papers. Track your performance and improve!
                    </p>
                    <div className="flex flex-wrap items-center gap-4 justify-center sm:justify-start">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 size={18} className="text-yellow-400" />
                            <span className="font-bold">Real Exam Feel</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 size={18} className="text-yellow-400" />
                            <span className="font-bold">Instant Results</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 size={18} className="text-yellow-400" />
                            <span className="font-bold">Detailed Analysis</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                <div className="relative w-full md:max-w-md group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                    <Input
                        placeholder="Search for tests..."
                        className="pl-12 h-14 rounded-2xl border-slate-200 focus:ring-primary shadow-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {categories.map(cat => (
                        <Button
                            key={cat}
                            variant={activeCategory === cat ? 'default' : 'outline'}
                            className={`rounded-xl font-bold h-10 px-6 transition-all ${activeCategory === cat ? 'shadow-md scale-105' : 'bg-white border-slate-200 text-slate-500'}`}
                            onClick={() => setActiveCategory(cat)}
                        >
                            {cat}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Test Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-64 rounded-3xl w-full" />)
                ) : filteredTests.length > 0 ? (
                    filteredTests.map((test) => (
                        <Card key={test.id} className="group border-0 shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
                            <CardContent className="p-0">
                                <div className="p-8 space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-primary/5 transition-colors relative">
                                            <Target className="text-primary" size={32} />
                                            {attemptedTestIds.includes(test.id) && (
                                                <div className="absolute -top-2 -right-2 bg-white rounded-full p-0.5 shadow-md">
                                                    <CheckCircle2 className="text-green-500 fill-green-500 text-white" size={24} />
                                                </div>
                                            )}
                                        </div>
                                        <Badge variant="outline" className="border-primary/20 text-primary font-bold uppercase tracking-widest text-[10px]">
                                            {test.category}
                                        </Badge>
                                    </div>

                                    <div className="space-y-2">
                                        <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">{test.title}</h3>
                                        <p className="text-sm text-slate-500 line-clamp-2 font-medium">{test.description}</p>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                        <div className="flex items-center gap-4 text-xs font-black text-slate-400">
                                            <div className="flex items-center gap-1.5">
                                                <BookOpen size={14} className="text-primary/50" />
                                                {test.total_questions} Questions
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={14} className="text-primary/50" />
                                                {test.duration} Min
                                            </div>
                                        </div>
                                    </div>

                                    {attemptedTestIds.includes(test.id) ? (
                                        <div className="flex gap-3 w-full">
                                            <Button
                                                variant="outline"
                                                className="flex-1 h-12 rounded-xl font-black text-sm bg-white border-2 border-slate-100 hover:bg-slate-50 text-slate-700"
                                                onClick={() => router.push(`/practice/${test.id}?review=true`)}
                                            >
                                                Review
                                            </Button>
                                            <Button
                                                className="flex-1 h-12 rounded-xl font-black text-sm"
                                                onClick={() => router.push(`/practice/${test.id}`)}
                                            >
                                                Re-attempt
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button
                                            className="w-full h-12 rounded-xl font-black text-sm group-hover:shadow-lg group-hover:shadow-primary/25 transition-all"
                                            onClick={() => router.push(`/practice/${test.id}`)}
                                        >
                                            Start Test
                                            <ChevronRight size={18} className="ml-1 group-hover:translate-x-1 transition-transform" />
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center space-y-4">
                        <Filter className="mx-auto w-16 h-16 text-slate-200" />
                        <h3 className="text-xl font-bold text-slate-400">No tests found matching your criteria</h3>
                        <Button variant="link" onClick={() => { setActiveCategory('All'); setSearchQuery(''); }}>Clear all filters</Button>
                    </div>
                )}
            </div>
        </div>
    );
}
