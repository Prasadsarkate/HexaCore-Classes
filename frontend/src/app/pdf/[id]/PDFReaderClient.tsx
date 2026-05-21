"use client";

import { useRouter, usePathname, useParams } from "next/navigation";
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getPDFById, getPlaylistPDFs, getAssetUrl } from '@/services/api';
import type { PDF } from '@/types/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, FileText, ChevronRight } from 'lucide-react';

export default function PDFReaderClient() {
    const params = useParams();
    const id = params?.id as string;
    const navigate = useRouter();
    const pathname = usePathname();
    const { user, loading } = useAuth();

    const [pdf, setPdf] = useState<PDF | null>(null);
    const [playlistPdfs, setPlaylistPdfs] = useState<PDF[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (loading) return;
        if (!user) {
            navigate.push(`/login?from=${pathname}`);
            return;
        }

        let activeId = id;
        const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if ((activeId === 'id' || activeId?.includes('-')) && typeof window !== 'undefined') {
            const parts = window.location.pathname.split('/');
            const pathId = parts[parts.length - 1];
            if (pathId && pathId !== 'id') {
                activeId = pathId;
            }
        }

        if (activeId && activeId.includes('-')) {
            const match = activeId.match(uuidRegex);
            if (match) activeId = match[0];
        }

        if (activeId && activeId !== 'id') {
            loadPDF(activeId);
        }
    }, [id, user, loading, pathname, navigate]);

    const loadPDF = async (pdfId: string) => {
        if (!pdfId || pdfId === 'id') return;
        setIsLoading(true);
        try {
            const pdfData = await getPDFById(pdfId);
            if (pdfData) {
                setPdf(pdfData);
                if (pdfData.playlist_id) {
                    const pdfs = await getPlaylistPDFs(pdfData.playlist_id);
                    setPlaylistPdfs(pdfs || []);
                }
            }
        } catch (error) {
            console.error("Failed to load PDF:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const getEmbedUrl = (originalUrl: string) => {
        if (!originalUrl) return '';
        try {
            if (originalUrl.includes('drive.google.com')) {
                let driveId = '';
                if (originalUrl.includes('/file/d/')) {
                    const parts = originalUrl.split('/file/d/');
                    if (parts.length > 1) {
                        driveId = parts[1].split('/')[0];
                    }
                } else if (originalUrl.includes('id=')) {
                    const searchParams = new URLSearchParams(new URL(originalUrl).search);
                    driveId = searchParams.get('id') || '';
                }
                if (driveId) return `https://drive.google.com/file/d/${driveId}/preview`;
            }
            return getAssetUrl(originalUrl);
        } catch (e) {
            return getAssetUrl(originalUrl);
        }
    };

    const getDirectDownloadUrl = (originalUrl: string) => {
        if (!originalUrl) return '';
        try {
            if (originalUrl.includes('drive.google.com')) {
                let driveId = '';
                if (originalUrl.includes('/file/d/')) {
                    const parts = originalUrl.split('/file/d/');
                    if (parts.length > 1) {
                        driveId = parts[1].split('/')[0];
                    }
                } else if (originalUrl.includes('id=')) {
                    const searchParams = new URLSearchParams(new URL(originalUrl).search);
                    driveId = searchParams.get('id') || '';
                }
                if (driveId) return `https://drive.google.com/uc?export=download&id=${driveId}`;
            }
            return getAssetUrl(originalUrl);
        } catch (e) {
            return getAssetUrl(originalUrl);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading PDF...</p>
                </div>
            </div>
        );
    }

    if (!pdf) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <p className="text-muted-foreground mb-4">PDF not found</p>
                    <Button onClick={() => navigate.back()}>Go Back</Button>
                </div>
            </div>
        );
    }

    const embedUrl = pdf.pdf_url ? getEmbedUrl(pdf.pdf_url) : '';

    return (
        <div className="min-h-screen bg-background pb-0 flex flex-col h-screen overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md shrink-0">
                <div className="px-4 py-3 sm:px-6 flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate.push(`/playlist/${pdf.playlist_id}`)}
                        className="text-primary-foreground hover:bg-primary-foreground/10"
                    >
                        <ArrowLeft size={20} className="mr-2" />
                        Back to Playlist
                    </Button>
                    <h1 className="text-lg font-bold truncate">{pdf.title}</h1>
                </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">
                <div className="flex-1 lg:w-3/4 bg-zinc-100 dark:bg-zinc-900 relative">
                    {embedUrl ? (
                         <iframe
                            src={embedUrl}
                            className="w-full h-full border-0 bg-white"
                            title={pdf.title}
                            allow="autoplay"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-white gap-4">
                            <FileText size={48} className="text-slate-200" />
                            <p className="text-slate-500 font-medium">PDF content is not available</p>
                        </div>
                    )}
                    {pdf.pdf_url?.includes('drive.google.com') && (
                        <div
                            className="absolute top-0 right-0 w-20 h-20 z-10 cursor-default"
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                            }}
                        />
                    )}
                </div>

                <div className="lg:w-1/4 bg-card border-l border-border flex flex-col w-full h-auto lg:h-full max-h-[45vh] lg:max-h-full overflow-hidden">
                    <div className="p-4 lg:p-6 border-b border-border shrink-0">
                        <h2 className="text-2xl font-bold mb-4 hidden lg:block">{pdf.title}</h2>
                        {pdf.description && (
                            <p className="text-muted-foreground mb-6 leading-relaxed hidden lg:block">
                                {pdf.description}
                            </p>
                        )}

                        {pdf.download_url && (
                            <Button
                                onClick={() => window.open(getDirectDownloadUrl(pdf.download_url || pdf.pdf_url), '_blank')}
                                className="w-full rounded-xl py-6 text-lg font-semibold shadow-lg hover:shadow-xl transition-all mb-4 lg:mb-4"
                            >
                                <Download className="mr-3" size={24} />
                                Download PDF
                            </Button>
                        )}

                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2 hidden lg:flex">
                            <FileText size={16} />
                            <span>Page {pdf.page_count ? pdf.page_count : 'N/A'}</span>
                        </div>
                    </div>

                    {playlistPdfs.length > 1 && (
                        <div className="p-4 flex-1 overflow-y-auto">
                            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                                More in this playlist
                            </h3>
                            <div className="space-y-3">
                                {playlistPdfs.map((item, index) => (
                                    <button
                                        key={item.id}
                                        onClick={() => navigate.push(`/pdf/${item.id}`)}
                                        className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-3 group ${item.id === pdf.id
                                            ? 'bg-primary/10 border border-primary/20 shadow-sm'
                                            : 'hover:bg-muted'
                                            }`}
                                    >
                                        <div className={`mt-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${item.id === pdf.id ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20 text-muted-foreground'
                                            }`}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h4 className={`font-medium line-clamp-2 ${item.id === pdf.id ? 'text-primary' : 'group-hover:text-primary'
                                                }`}>
                                                {item.title}
                                            </h4>
                                        </div>
                                        {item.id === pdf.id && (
                                            <ChevronRight className="ml-auto text-primary shrink-0 self-center" size={16} />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
