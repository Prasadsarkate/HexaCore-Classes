"use client";

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Download, ExternalLink, BookOpen, Info, CheckCircle2, Search, Upload, X, Loader2, AlertCircle, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { getPDFs, getAssetUrl, uploadPDF, deletePDF } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { PDF } from '@/types/types';

export default function Library() {
    const { user } = useAuth();
    const navigate = useRouter();
    const pathname = "/library";
    const [resources, setResources] = useState<PDF[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [visibleCount, setVisibleCount] = useState(8);

    // Upload Modal States
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadTitle, setUploadTitle] = useState("");
    const [uploadCategory, setUploadCategory] = useState("Handwritten Notes");
    const [uploadThumbnailUrl, setUploadThumbnailUrl] = useState("");
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [uploadSuccess, setUploadSuccess] = useState("");

    const isAdmin = user?.role === 'admin';

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this PDF?")) return;
        try {
            await deletePDF(id);
            loadData();
        } catch (err: any) {
            console.error("Failed to delete PDF:", err);
            alert("Failed to delete PDF: " + err.message);
        }
    };

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await getPDFs();
            setResources(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load PDFs:", err);
            setResources([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const categories = ["All", "Handwritten Notes", "E-Book", "Formula Sheet"];

    const filteredResources = useMemo(() => {
        const safeResources = Array.isArray(resources) ? resources : [];
        return safeResources.filter(res => {
            const title = res?.title?.toLowerCase() || "";
            const category = res?.category?.toLowerCase() || "";
            const query = searchQuery.toLowerCase();
            const matchesSearch = title.includes(query) || category.includes(query);
            const matchesCategory = activeCategory === "All" || res?.category === activeCategory;
            return matchesSearch && matchesCategory;
        });
    }, [resources, searchQuery, activeCategory]);

    useEffect(() => {
        setVisibleCount(8);
    }, [searchQuery, activeCategory, resources]);

    const visibleResources = useMemo(() => filteredResources.slice(0, visibleCount), [filteredResources, visibleCount]);
    const hasMoreResources = visibleCount < filteredResources.length;

    const handleDownload = (res: PDF) => {
        if (!user) {
            navigate.push(`/login?from=${pathname}`);
            return;
        }
        const url = getAssetUrl(res.file_path || res.download_url);
        if (typeof window !== 'undefined') {
            window.open(url, '_blank');
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploadError("");
        setUploadSuccess("");

        if (!uploadTitle.trim()) {
            setUploadError("Title is required");
            return;
        }
        if (!uploadFile) {
            setUploadError("Please select a PDF file");
            return;
        }
        if (uploadFile.type !== "application/pdf") {
            setUploadError("Only PDF files are allowed");
            return;
        }

        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append('title', uploadTitle);
            formData.append('category', uploadCategory);
            formData.append('file', uploadFile);
            if (uploadThumbnailUrl) {
                formData.append('thumbnail_url', uploadThumbnailUrl);
            }

            await uploadPDF(formData);

            setUploadSuccess("PDF uploaded successfully!");
            setUploadTitle("");
            setUploadThumbnailUrl("");
            setUploadFile(null);
            setTimeout(() => {
                setIsUploadModalOpen(false);
                setUploadSuccess("");
                loadData();
            }, 1500);
        } catch (err: any) {
            setUploadError(err.message || "Failed to upload PDF");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
            {/* Hero Section */}
            <div className="relative rounded-[2rem] bg-slate-900 border border-slate-800 p-6 sm:p-10 overflow-hidden text-white shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-[60px] translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex-1 space-y-4 text-center md:text-left">
                        <div className="flex items-center justify-center md:justify-start gap-2">
                            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-black tracking-widest px-3 py-0.5 text-[10px] uppercase">KNOWLEDGE HUB</Badge>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black leading-tight">Your Digital <span className="text-emerald-400 italic">Library</span></h1>
                        <p className="text-slate-400 font-medium max-w-xl text-sm sm:text-base">
                            Access premium books, handwritten notes, and curated study materials. Everything you need to excel in your studies, available at your fingertips.
                        </p>
                    </div>
                    {isAdmin && (
                        <Button
                            onClick={() => setIsUploadModalOpen(true)}
                            className="bg-emerald-500 text-white hover:bg-emerald-600 font-black rounded-xl px-6 h-12 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 shrink-0"
                        >
                            <Upload size={18} />
                            Upload PDF
                        </Button>
                    )}
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/80 backdrop-blur-xl p-3 rounded-2xl shadow-sm border border-slate-100 sticky top-20 z-30">
                <div className="relative w-full md:max-w-md group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
                    <Input
                        placeholder="Search materials..."
                        className="h-12 pl-12 pr-4 rounded-xl border-slate-200 bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm font-medium transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="w-full md:w-auto">
                    <div className="flex flex-wrap justify-center gap-2">
                        {categories.map(cat => (
                            <Button
                                key={cat}
                                variant={activeCategory === cat ? 'default' : 'ghost'}
                                className={`rounded-lg font-bold text-sm h-10 px-4 transition-all duration-300 ${activeCategory === cat ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
                                onClick={() => setActiveCategory(cat)}
                            >
                                {cat}
                            </Button>
                        ))}
                        {(activeCategory !== "All" || searchQuery) && (
                            <Button
                                variant="ghost"
                                className="rounded-lg font-bold h-10 px-4 text-red-500 hover:bg-red-50 hover:text-red-600"
                                onClick={() => {
                                    setActiveCategory('All');
                                    setSearchQuery('');
                                }}
                            >
                                <X size={16} className="mr-1" /> Clear
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-600">
                    {loading ? 'Loading resources...' : `${filteredResources.length} resources found`}
                </p>
            </div>

            {/* Library Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-3">
                {loading ? (
                    [1, 2, 3, 4, 5, 6, 7, 8].map(i => <Skeleton key={i} className="h-80 rounded-3xl w-full" />)
                ) : filteredResources.length > 0 ? (
                    visibleResources.map((res) => (
                        <Card key={res.id} className="group border-0 shadow-md rounded-2xl overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 bg-white flex flex-col relative w-full cursor-pointer" onClick={() => {
                            if (!user) {
                                navigate.push(`/login?from=${pathname}`);
                                return;
                            }
                            navigate.push(`/pdf/${res.id}`);
                        }}>
                            {/* Card Content & Thumbnail */}
                            <CardContent className="p-0 flex flex-col h-full relative z-10 bg-white">
                                {/* Top Image Area - Book Cover Design */}
                                <div className="relative aspect-[3/4] w-full bg-slate-100 overflow-hidden shrink-0 shadow-[inset_0_-10px_20px_rgba(0,0,0,0.05)] border-b border-slate-200">
                                    {/* Book Spine Overlay Effect */}
                                    <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-black/20 via-black/5 to-transparent z-20 mix-blend-multiply pointer-events-none" />
                                    <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-white/40 z-20 pointer-events-none" />

                                    {/* Badges Overlay */}
                                    <div className="absolute top-3 right-3 z-30 flex gap-2">
                                        <Badge className="bg-white/95 text-slate-800 backdrop-blur-md border border-slate-200/50 shadow-sm font-black text-[10px] uppercase tracking-wider px-2.5 py-1">
                                            {res.category}
                                        </Badge>
                                    </div>

                                    {isAdmin && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDelete(res.id); }}
                                            className="absolute top-3 left-3 z-30 bg-red-500/90 text-white backdrop-blur-md border border-red-500 w-8 h-8 rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 hover:scale-105 transition-all opacity-0 group-hover:opacity-100"
                                            title="Delete PDF"
                                        >
                                            <Trash2 size={14} strokeWidth={2.5} />
                                        </button>
                                    )}

                                    {/* Thumbnail Image */}
                                    {res.thumbnail_url ? (
                                        <img src={getAssetUrl(res.thumbnail_url)} alt={res.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 origin-left" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 group-hover:scale-[1.03] transition-transform duration-700 origin-left">
                                            <BookOpen className="w-12 h-12 text-indigo-200" />
                                            <span className="absolute bottom-6 font-black text-indigo-900/10 text-4xl -rotate-90 origin-left left-2 tracking-widest uppercase">PDF PDF</span>
                                        </div>
                                    )}

                                    {/* Hover Action Buttons */}
                                    <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3 p-6 z-10 backdrop-blur-[2px]">
                                        <Button
                                            className="w-full rounded-xl font-bold bg-white text-slate-900 hover:bg-indigo-50 hover:text-indigo-700 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 h-11 shadow-lg"
                                            onClick={(e) => { e.stopPropagation(); handleDownload(res); }}
                                        >
                                            <Download className="mr-2" size={18} /> Download
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="w-full rounded-xl font-bold border-white text-white hover:bg-white/20 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 delay-75 h-11 bg-black/40 backdrop-blur-md"
                                            onClick={(e) => { e.stopPropagation(); navigate.push(`/pdf/${res.id}`); }}
                                        >
                                            <ExternalLink className="mr-2" size={18} /> Preview
                                        </Button>
                                    </div>
                                </div>

                                {/* Text Details Area */}
                                <div className="p-4 flex flex-col flex-1 justify-between bg-gradient-to-br from-white to-slate-50 relative">
                                    {/* Paper Edge effect on the right */}
                                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-gradient-to-l from-slate-200 to-transparent pointer-events-none" />

                                    <h3
                                        className="font-extrabold text-slate-800 text-[15px] leading-snug group-hover:text-indigo-600 transition-colors line-clamp-2"
                                        title={res.title}
                                    >
                                        {res.title}
                                    </h3>

                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200/60 z-10">
                                        <div className="flex items-center gap-1.5 text-slate-500 font-semibold text-[11px]">
                                            <FileText size={14} className="text-emerald-500" />
                                            <span className="truncate max-w-[120px]">{typeof res.subject === 'object' ? (res.subject as any)?.name : res.subject || 'Document'}</span>
                                        </div>
                                        <Badge variant="secondary" className="bg-slate-100 text-slate-500 border border-slate-200/50 rounded-md px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider shadow-sm">
                                            {res.file_size || 'PDF'}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center space-y-4 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                        <BookOpen className="mx-auto w-16 h-16 text-slate-200" />
                        <h3 className="text-xl font-bold text-slate-700">No resources found</h3>
                        <p className="text-slate-500">Try changing category or search query.</p>
                        <Button variant="link" onClick={() => { setActiveCategory('All'); setSearchQuery(''); }}>Clear all filters</Button>
                    </div>
                )}
            </div>

            {!loading && filteredResources.length > 0 && (
                <div className="flex justify-center pt-2">
                    {hasMoreResources ? (
                        <Button
                            onClick={() => setVisibleCount((prev) => prev + 8)}
                            className="rounded-2xl h-11 px-8 font-bold shadow-sm hover:shadow-md"
                        >
                            Load More
                        </Button>
                    ) : (
                        <p className="text-sm font-medium text-slate-400">You have reached the end of resources.</p>
                    )}
                </div>
            )}

            {/* Upload Modal */}
            {isUploadModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <Card className="w-full max-w-md border-0 shadow-2xl rounded-[2rem] overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-black text-slate-900">Upload PDF</h2>
                                <Button variant="ghost" size="icon" onClick={() => setIsUploadModalOpen(false)} className="rounded-full">
                                    <X size={20} />
                                </Button>
                            </div>

                            <form onSubmit={handleUpload} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Document Title</label>
                                    <Input
                                        placeholder="Enter PDF title"
                                        value={uploadTitle}
                                        onChange={(e) => setUploadTitle(e.target.value)}
                                        className="rounded-xl h-12 border-slate-200 focus:ring-primary"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Category</label>
                                    <select
                                        className="w-full h-12 rounded-xl border border-slate-200 px-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white font-medium"
                                        value={uploadCategory}
                                        onChange={(e) => setUploadCategory(e.target.value)}
                                        aria-label="Select Category"
                                        title="Select Category"
                                    >
                                        {categories.filter(c => c !== "All").map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Thumbnail URL (Optional)</label>
                                    <Input
                                        placeholder="https://example.com/thumbnail.jpg"
                                        value={uploadThumbnailUrl}
                                        onChange={(e) => setUploadThumbnailUrl(e.target.value)}
                                        className="rounded-xl h-12 border-slate-200 focus:ring-primary"
                                    />
                                    <p className="text-[11px] text-slate-400 ml-1">Leave empty to auto-generate a placeholder cover</p>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">PDF File</label>
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            accept="application/pdf"
                                            onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                            className="hidden"
                                            id="pdf-upload"
                                        />
                                        <label
                                            htmlFor="pdf-upload"
                                            className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-6 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
                                        >
                                            <Upload className={`w-8 h-8 ${uploadFile ? 'text-emerald-500' : 'text-slate-400'}`} />
                                            <span className="mt-2 text-sm font-bold text-slate-600">
                                                {uploadFile ? uploadFile.name : "Choose PDF file"}
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                {uploadError && (
                                    <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 text-red-600 text-sm font-bold">
                                        <AlertCircle size={18} />
                                        {uploadError}
                                    </div>
                                )}

                                {uploadSuccess && (
                                    <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-50 text-emerald-600 text-sm font-bold">
                                        <CheckCircle2 size={18} />
                                        {uploadSuccess}
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    disabled={isUploading}
                                    className="w-full h-12 rounded-xl font-black text-base mt-4 shadow-lg shadow-primary/20"
                                >
                                    {isUploading ? (
                                        <>
                                            <Loader2 className="mr-2 animate-spin" size={20} />
                                            Uploading...
                                        </>
                                    ) : "Upload Resource"}
                                </Button>
                            </form>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
