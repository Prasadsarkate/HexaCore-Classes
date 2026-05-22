"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from 'next/script';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
    getAssetUrl, getPlaylistProgress, updateVideoProgress, 
    checkBookmark, createBookmark, removeBookmark, sendOtp, getMyCertificates, claimCertificate,
    validateDiscountCode, freeEnrollWithCoupon, createRazorpayOrder, verifyRazorpayPayment, getRazorpayStatus,
    getSubjectEnrollments, getPublicPaymentConfig, submitManualPayment, type PublicPaymentConfig
} from '@/services/api';
import type { Playlist, Video, VideoProgress, PDF, Subject } from '@/types/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
    ArrowLeft, ArrowRight, PlayCircle, CheckCircle, FileText, User, Share2, Heart, Award, ShieldCheck, Globe, Star, Info, Languages, Calendar, Loader2,
    Tag, CreditCard, Upload, IndianRupee, Sparkles, X
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useEffect } from "react";

interface PlaylistClientProps {
    playlist: Playlist;
    videos: Video[];
    pdfs: PDF[];
    subjects: Subject[];
    initialProgress?: VideoProgress[];
}

export default function PlaylistClient({ playlist, videos, pdfs, subjects, initialProgress = [] }: PlaylistClientProps) {
    const navigate = useRouter();
    const { toast } = useToast();
    const { profile, user } = useAuth();
    const [progress, setProgress] = useState<VideoProgress[]>(initialProgress);
    const [isEnrolling, setIsEnrolling] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [wishlistId, setWishlistId] = useState<string | null>(null);
    const [ratingsCount, setRatingsCount] = useState(playlist.ratings_count ?? 0);
    const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [otp, setOtp] = useState("");
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [userCertificates, setUserCertificates] = useState<any[]>([]);
    const [isClaiming, setIsClaiming] = useState(false);

    const [couponCode, setCouponCode] = useState('');
    const [couponResult, setCouponResult] = useState<any>(null);
    const [isCouponLoading, setIsCouponLoading] = useState(false);
    const [couponError, setCouponError] = useState('');
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentStep, setPaymentStep] = useState<'choose' | 'manual' | 'processing' | 'free_info'>('choose');
    const [manualScreenshot, setManualScreenshot] = useState<File | null>(null);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [manualFullName, setManualFullName] = useState('');
    const [manualPhone, setManualPhone] = useState('');
    const [manualEmail, setManualEmail] = useState('');
    const [manualTransactionId, setManualTransactionId] = useState('');
    const [enrolledSubjects, setEnrolledSubjects] = useState<any[]>([]);
    const [paymentConfig, setPaymentConfig] = useState<PublicPaymentConfig | null>(null);
    const [purchaseType, setPurchaseType] = useState<'COURSE' | 'COMBO'>('COURSE');

    const isPaidCourse = playlist.course_type === 'paid' && playlist.price && playlist.price > 0;

    const isEnrolled = isPaidCourse
        ? (!!user && enrolledSubjects.some((e: any) => e.subject_id === playlist.subject_id || e.subjectId === playlist.subject_id || e.id === playlist.subject_id || e.subject_id === playlist.subject?.id || e.subjectId === playlist.subject?.id))
        : (progress.length > 0 || (!!user && enrolledSubjects.some((e: any) => e.subject_id === playlist.subject_id || e.subjectId === playlist.subject_id || e.id === playlist.subject_id || e.subject_id === playlist.subject?.id || e.subjectId === playlist.subject?.id)));

    // Sync state if playlist updates
    useEffect(() => {
        setRatingsCount(playlist.ratings_count ?? 0);
    }, [playlist.ratings_count]);

    useEffect(() => {
        if (profile && playlist?.id) {
            loadProgress();
            checkWishlist();
        }
    }, [profile, playlist?.id]);

    useEffect(() => {
        if (playlist?.id) {
            getPublicPaymentConfig(purchaseType, playlist.id)
                .then(cfg => setPaymentConfig(cfg))
                .catch(() => {});
        }
    }, [playlist?.id, purchaseType]);

    const loadProgress = async () => {
        try {
            const [progressData, certsData, enrollmentsData] = await Promise.all([
                getPlaylistProgress(profile?.id || '', playlist.id),
                getMyCertificates(),
                profile?.id ? getSubjectEnrollments(profile.id) : Promise.resolve([])
            ]);
            setProgress(progressData as VideoProgress[] || []);
            setUserCertificates(certsData || []);
            setEnrolledSubjects(enrollmentsData || []);
        } catch (e) {
            console.error('Failed to load progress:', e);
        }
    };

    const checkWishlist = async () => {
        if (!user) return;
        try {
            const res = await checkBookmark({ user_id: user.id, playlist_id: playlist.id });
            setIsWishlisted(res.exists);
            setWishlistId(res.id);
        } catch (e) {
            console.error('Failed to check wishlist:', e);
        }
    };

    const handleShare = async () => {
        const shareData = {
            title: playlist.title,
            text: playlist.description || 'Check out this course on HexaCore Classes!',
            url: window.location.href,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                toast({
                    title: "Link Copied!",
                    description: "Course link has been copied to clipboard.",
                });
            }
        } catch (err) {
            console.error('Error sharing:', err);
        }
    };

    const handleWishlist = async () => {
        if (!user) {
            navigate.push('/login');
            return;
        }

        try {
            if (isWishlisted && wishlistId) {
                await removeBookmark(wishlistId);
                setIsWishlisted(false);
                setWishlistId(null);
                setRatingsCount(prev => Math.max(0, prev - 1));
                toast({
                    title: "Removed from Wishlist",
                    description: "This course has been removed from your wishlist.",
                });
            } else {
                const res = await createBookmark({ user_id: user.id, playlist_id: playlist.id });
                // Handle different response formats robustly
                const newId = res?.id || (res && typeof res === 'object' && res.id);
                setIsWishlisted(true);
                setWishlistId(newId || 'temp');
                setRatingsCount(prev => prev + 1);
                toast({
                    title: "Added to Wishlist",
                    description: "This course has been added to your wishlist.",
                });
                if (!newId) checkWishlist(); // Fetch real ID if missing
            }
        } catch (err) {
            console.error('Error updating wishlist:', err);
            toast({
                title: "Action Failed",
                description: "Something went wrong. Please try again.",
                variant: "destructive"
            });
        }
    };

    const completedCount = progress.filter(p => p.completed).length;
    const progressPercentage = videos.length > 0 ? (completedCount / videos.length) * 100 : 0;
    const subject = subjects.find(s => s.id === playlist.subject_id);

    const formatDuration = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
    };

    const handleVideoClick = (videoId: string) => {
        if (isPaidCourse && !isEnrolled) {
            toast({
                title: "Enrollment Required",
                description: "Please enroll in this course to watch the video lectures.",
                variant: "destructive"
            });
            return;
        }
        navigate.push(`/video/${videoId}?autoplay=true`);
    };

    const handleClaimCertificate = async () => {
        if (!user) return;
        const claimed = userCertificates.find((c: any) => c.playlistId === playlist.id || c.playlist_id === playlist.id);
        if (claimed) {
             navigate.push(`/certificate?certNo=${claimed.certificateNo || claimed.certificate_no}`);
             return;
        }
        setIsClaiming(true);
        try {
            const res = await claimCertificate(playlist.id);
            toast({ title: "Success", description: "Certificate claimed successfully!" });
            setUserCertificates(prev => [...prev, res]);
            const cNo = (res as any)?.certificateNo || (res as any)?.data?.certificateNo;
            if (cNo) {
                navigate.push(`/certificate?certNo=${cNo}`);
            } else {
                navigate.push('/profile');
            }
        } catch (err) {
            const errorMsg = (err as any)?.response?.data?.message || (err as any)?.message || "Failed to claim certificate";
            toast({ title: "Claim Failed", description: errorMsg, variant: "destructive" });
        } finally {
            setIsClaiming(false);
        }
    };


    // ── Coupon Handling ──
    const basePrice = purchaseType === 'COMBO' ? (playlist.combo_price || 0) : (playlist.price || 0);
    const finalPrice = couponResult?.valid ? couponResult.final_amount : basePrice;
    const isFreeWithCoupon = couponResult?.valid && couponResult.final_amount === 0;

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) return;
        setIsCouponLoading(true);
        setCouponError('');
        setCouponResult(null);
        try {
            const result = await validateDiscountCode(couponCode.trim(), playlist.id, basePrice);
            if (result.valid) {
                setCouponResult(result);
            } else {
                setCouponError(result.error || 'Invalid coupon code');
            }
        } catch (e: any) {
            setCouponError(e.message || 'Failed to validate coupon');
        } finally {
            setIsCouponLoading(false);
        }
    };

    const handleRemoveCoupon = () => {
        setCouponCode('');
        setCouponResult(null);
        setCouponError('');
    };

    const handleFreeEnroll = async () => {
        if (!user) { navigate.push('/login'); return; }
        setIsProcessingPayment(true);
        try {
            await freeEnrollWithCoupon({
                user_id: user.id,
                entity_id: playlist.id,
                entity_type: purchaseType,
                discount_code: couponCode.trim(),
                user_name: manualFullName.trim(),
                user_email: manualEmail.trim() || user.email || '',
                user_phone: manualPhone.trim(),
            });
            toast({ title: '🎉 Enrolled for FREE!', description: `Coupon ${couponCode} applied successfully!` });
            setIsPaymentModalOpen(false);
            handleRemoveCoupon();
            // Start enrollment
            if (videos[0]) {
                await updateVideoProgress(user.id, videos[0].id, playlist.id, 0, false);
                handleVideoClick(videos[0].id);
            }
        } catch (e: any) {
            toast({ title: 'Error', description: e.message || 'Failed to enroll', variant: 'destructive' });
        } finally {
            setIsProcessingPayment(false);
        }
    };

    const handleRazorpayPayment = async () => {
        if (!user) { navigate.push('/login'); return; }
        setIsProcessingPayment(true);
        try {
            const statusRes = await getRazorpayStatus();
            if (!statusRes.configured) {
                toast({ title: 'Payment Unavailable', description: 'Online payment is not configured yet.', variant: 'destructive' });
                return;
            }

            const orderData = await createRazorpayOrder({
                user_id: user.id,
                user_name: profile?.full_name || profile?.username || '',
                user_email: profile?.email || '',
                entity_id: playlist.id,
                entity_name: playlist.title + (purchaseType === 'COMBO' ? ' + Internship Combo' : ''),
                amount: finalPrice.toString(),
                discount_code: couponResult?.valid ? couponCode : undefined,
                entity_type: purchaseType,
            });

            const options = {
                key: orderData.key_id,
                amount: orderData.amount,
                currency: orderData.currency || 'INR',
                name: 'HexaCore Classes',
                description: `Purchase: ${playlist.title}`,
                order_id: orderData.order_id,
                handler: async (response: any) => {
                    try {
                        await verifyRazorpayPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });
                        toast({ title: '✅ Payment Successful!', description: 'You can now access the course.' });
                        setIsPaymentModalOpen(false);
                        if (videos[0]) {
                            await updateVideoProgress(user!.id, videos[0].id, playlist.id, 0, false);
                            handleVideoClick(videos[0].id);
                        }
                    } catch (err: any) {
                        toast({ title: 'Verification Failed', description: err.message, variant: 'destructive' });
                    }
                },
                prefill: { name: profile?.full_name || '', email: profile?.email || '' },
                theme: { color: '#6366f1' },
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.open();
        } catch (e: any) {
            toast({ title: 'Payment Error', description: e.message || 'Something went wrong', variant: 'destructive' });
        } finally {
            setIsProcessingPayment(false);
        }
    };

    const handleManualPayment = async () => {
        if (!user || !manualScreenshot || !manualFullName.trim() || !manualPhone.trim()) return;
        setIsProcessingPayment(true);
        try {
            const formData = new FormData();
            formData.append('screenshot', manualScreenshot);
            formData.append('user_id', user.id);
            formData.append('entity_id', playlist.id);
            formData.append('entity_type', purchaseType);
            formData.append('amount', finalPrice.toString());
            formData.append('user_name', manualFullName.trim());
            formData.append('user_email', manualEmail.trim() || user.email || '');
            formData.append('user_phone', manualPhone.trim());
            formData.append('transaction_id', manualTransactionId.trim());
            if (couponResult?.valid) {
                formData.append('discount_code', couponCode);
            }
            await submitManualPayment(formData);
            toast({
                title: '📋 Payment Submitted',
                description: 'Your payment is under review. You will get access once verified by admin.'
            });
            setIsPaymentModalOpen(false);
            setManualScreenshot(null);
            setManualTransactionId('');
        } catch (e: any) {
            toast({
                title: 'Submission Failed',
                description: e.message || 'Failed to submit payment details.',
                variant: 'destructive'
            });
        } finally {
            setIsProcessingPayment(false);
        }
    };

    const handleEnroll = async () => {
        if (!playlist.id || !videos[0]?.id) return;

        if (!user) {
            navigate.push('/login');
            return;
        }

        if (isEnrolled) {
            handleVideoClick(videos[0].id);
            return;
        }

        // If paid course → open payment modal
        if (isPaidCourse) {
            setPaymentStep('choose');
            setManualScreenshot(null);
            setManualTransactionId('');
            if (profile) {
                setManualFullName(profile.full_name || '');
                setManualEmail(profile.email || '');
                setManualPhone(profile.phone || '');
            } else {
                setManualFullName('');
                setManualEmail('');
                setManualPhone('');
            }
            setIsPaymentModalOpen(true);
            return;
        }

        setOtpSent(false);
        setIsOtpModalOpen(true);
    };

    const handleSendOtp = async () => {
        if (!user) return;
        setIsSendingOtp(true);
        try {
            await sendOtp(user.id);
            setOtpSent(true);
            toast({ title: "OTP Sent", description: "Verification code sent to your registered email." });
        } catch (error: any) {
            toast({ title: "Error", description: error.message || "Failed to send OTP", variant: "destructive" });
        } finally {
            setIsSendingOtp(false);
        }
    };

    const handleConfirmEnroll = async () => {
        if (!otp.trim()) return;
        setIsEnrolling(true);
        try {
            const res = await updateVideoProgress(user!.id, videos[0].id, playlist.id, 0, false);
            if (res.error) {
                console.error('Enrollment failed:', res.error);
                setIsLimitModalOpen(true);
                return;
            }
            setIsOtpModalOpen(false);
            setOtp("");
            handleVideoClick(videos[0].id);
        } catch (error: any) {
            console.error('Enrollment crashed:', error);
        } finally {
            setIsEnrolling(false);
        }
    };

    const decodeHtml = (text: any) => {
        if (!text || typeof text !== 'string') return '';
        return text
            .replace(/&amp;/g, '&')
            .replace(/&AMP;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
    };

    const safeFormatDate = (dateStr: string | null | undefined) => {
        if (!dateStr) return 'Recently';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return 'Recently';
            return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        } catch (e) {
            return 'Recently';
        }
    };

    return (
        <div className="pb-24">
            {isPaidCourse && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />}
            <section className="bg-gradient-to-br from-slate-950 via-[#0a0f1c] to-slate-900 -mx-4 sm:-mx-6 lg:-mx-8 px-6 sm:px-8 py-12 lg:py-16 text-white border-b border-slate-800/80 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/15 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4" />
                <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-500/15 rounded-full blur-[140px] -translate-y-1/3 -translate-x-1/4" />
                <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-violet-500/10 rounded-full blur-[100px] translate-y-1/2" />
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                    <div className="lg:col-span-8 space-y-4">
                        <nav className="flex items-center gap-2 text-primary font-bold text-[9px] uppercase tracking-[0.2em] opacity-80">
                            <Link href="/" className="hover:text-white transition-colors">Home</Link>
                            <ArrowLeft size={8} className="rotate-180" />
                            <Link href="/library" className="hover:text-white transition-colors">Courses</Link>
                            <ArrowLeft size={8} className="rotate-180" />
                            <span className="text-slate-500 truncate max-w-[200px]">{decodeHtml(subject?.name || 'Catalog')}</span>
                        </nav>

                        <div className="space-y-3">
                            <h1 className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] flex flex-wrap items-center gap-x-4 gap-y-2">
                                {decodeHtml(playlist.title)}
                                {isEnrolled && (
                                    <Badge className="bg-green-500/10 text-green-500 border-green-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                                        <CheckCircle size={10} className="mr-1" /> Enrolled
                                    </Badge>
                                )}
                            </h1>
                            <p className="text-sm md:text-base text-slate-400 max-w-2xl leading-relaxed font-medium">
                                {playlist.description}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <button 
                                onClick={handleWishlist} 
                                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl backdrop-blur-md bg-white/[0.03] border border-white/[0.06] shadow-sm transition-all hover:bg-white/[0.08] ${isWishlisted ? 'text-red-500 border-red-500/10 bg-red-500/5' : 'text-yellow-500'}`}
                                aria-label="Wishlist this course"
                            >
                                {isWishlisted ? <Heart size={14} fill="currentColor" /> : <Star size={14} fill="currentColor" />}
                                <span className="font-black text-[11px] tracking-wide">{playlist.rating ?? 0}</span>
                                <span className="text-slate-400 font-bold text-[10px]">({ratingsCount})</span>
                            </button>

                            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl backdrop-blur-md bg-white/[0.03] border border-white/[0.06] shadow-sm text-slate-200">
                                <User size={14} className="text-primary" />
                                <span className="font-bold text-[11px] tracking-wide">{(playlist.enrolled_count ?? 0).toLocaleString()} Enrolled</span>
                            </div>

                            {isWishlisted && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/10 text-[9px] font-black uppercase tracking-widest">
                                    <Heart size={10} fill="currentColor" /> Saved
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-4 mt-2 border-t border-slate-800/40">
                            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                                <Info size={12} className="text-primary" /> By <span className="text-white font-black">{playlist.author || 'HexaCore'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                                <Languages size={12} className="text-primary" /> {playlist.language || 'English'}
                            </div>
                            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                                <Calendar size={12} className="text-primary" /> Updated {safeFormatDate(playlist.updated_at)}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 pt-10 items-start">
                 {/* Sidebar Content (Moved logic for mobile) */}
                 <aside className="lg:col-span-4 order-1 lg:order-2 lg:sticky lg:top-24 space-y-6 lg:mt-[-120px] relative z-20">
                    <Card className="rounded-[2.5rem] border-slate-100 overflow-hidden shadow-2xl shadow-primary/10 bg-white p-0">
                        <div className="aspect-video relative overflow-hidden bg-slate-900">
                            <img src={getAssetUrl(playlist.thumbnail_url)} alt={playlist.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center group cursor-pointer" onClick={() => videos[0] && handleVideoClick(videos[0].id)}>
                                <div className="p-4 bg-white/20 backdrop-blur-md rounded-full border border-white/30 hover:scale-110 transition-transform">
                                    <PlayCircle className="text-white w-10 h-10" fill="currentColor" />
                                </div>
                            </div>
                            <Badge className="absolute top-4 right-4 bg-white/90 backdrop-blur text-slate-900 font-extrabold shadow-sm">Preview Course</Badge>
                        </div>
                        <CardContent className="p-6 space-y-6">
                            {/* Combo choice cards */}
                            {!!(playlist.linked_internship_id && playlist.combo_price) && !isEnrolled && (
                                <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-2xl">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPurchaseType('COURSE');
                                            handleRemoveCoupon();
                                        }}
                                        className={`py-3 px-3 rounded-xl text-center transition-all ${
                                            purchaseType === 'COURSE'
                                                ? 'bg-slate-900 text-white font-extrabold shadow-sm'
                                                : 'text-slate-600 font-bold hover:bg-slate-200/50'
                                        }`}
                                    >
                                        <span className="block text-[10px] uppercase tracking-wider">Course Only</span>
                                        <span className="block text-xs mt-0.5 font-extrabold">₹{playlist.price}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPurchaseType('COMBO');
                                            handleRemoveCoupon();
                                        }}
                                        className={`py-3 px-3 rounded-xl text-center transition-all relative overflow-hidden ${
                                            purchaseType === 'COMBO'
                                                ? 'bg-slate-900 text-white font-extrabold shadow-sm'
                                                : 'text-slate-600 font-bold hover:bg-slate-200/50'
                                        }`}
                                    >
                                        <div className="absolute top-0 right-0 bg-primary text-[7px] font-black text-white px-1.5 py-0.5 rounded-bl-md uppercase tracking-wider">Combo</div>
                                        <span className="block text-[10px] uppercase tracking-wider">Course + Internship</span>
                                        <span className="block text-xs mt-0.5 font-extrabold">₹{playlist.combo_price}</span>
                                    </button>
                                </div>
                            )}

                            {/* ── Price + Coupon Section ── */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <Badge className="bg-primary/10 text-primary border-primary/20 h-10 px-6 rounded-2xl text-lg font-black uppercase tracking-tighter shadow-sm">
                                        {(purchaseType === 'COMBO' ? !playlist.combo_price : (!playlist.price || playlist.price === 0)) ? 'Free Course' : `₹${purchaseType === 'COMBO' ? playlist.combo_price : playlist.price}`}
                                    </Badge>
                                    {couponResult?.valid && (
                                        <Badge className="bg-emerald-50 text-emerald-600 border-emerald-200 h-10 px-4 rounded-2xl text-lg font-black shadow-sm">
                                            → ₹{couponResult.final_amount}
                                        </Badge>
                                    )}
                                </div>

                                {/* Coupon Input (only for paid courses) */}
                                {isPaidCourse && !isEnrolled && (
                                    <div className="space-y-2">
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <Input
                                                    placeholder="Enter coupon code"
                                                    value={couponCode}
                                                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                                                    className="pl-9 h-11 rounded-xl border-slate-200 text-sm font-bold tracking-wider"
                                                    disabled={!!couponResult?.valid}
                                                />
                                            </div>
                                            {couponResult?.valid ? (
                                                <Button onClick={handleRemoveCoupon} variant="outline" className="h-11 rounded-xl px-3 border-red-200 text-red-500 hover:bg-red-50">
                                                    <X size={16} />
                                                </Button>
                                            ) : (
                                                <Button onClick={handleApplyCoupon} disabled={isCouponLoading || !couponCode.trim()}
                                                    className="h-11 rounded-xl px-5 font-bold text-sm">
                                                    {isCouponLoading ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
                                                </Button>
                                            )}
                                        </div>
                                        {couponError && <p className="text-xs text-red-500 font-semibold ml-1">{couponError}</p>}
                                        {couponResult?.valid && (
                                            <div className="flex items-center gap-2 text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-xl p-2.5">
                                                <Sparkles size={14} />
                                                {couponResult.discount_type === 'PERCENTAGE' ? `${couponResult.discount_value}% OFF` : `₹${couponResult.discount_amount} OFF`}
                                                {isFreeWithCoupon && <span className="ml-1 text-amber-600 font-black">— 100% FREE!</span>}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3 pt-2">
                                {/* Free Enroll Button (when 100% coupon applied) */}
                                {isPaidCourse && isFreeWithCoupon && !isEnrolled ? (
                                    <Button onClick={() => {
                                        setPaymentStep('free_info');
                                        if (profile) {
                                            setManualFullName(profile.full_name || '');
                                            setManualEmail(profile.email || '');
                                            setManualPhone(profile.phone || '');
                                        } else {
                                            setManualFullName('');
                                            setManualEmail('');
                                            setManualPhone('');
                                        }
                                        setIsPaymentModalOpen(true);
                                    }} disabled={isProcessingPayment}
                                        className="w-full h-14 rounded-2xl text-base font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2">
                                        <Sparkles size={18} /> Enroll for FREE
                                    </Button>
                                ) : (
                                    <Button onClick={handleEnroll} disabled={isEnrolling} className="w-full h-14 rounded-2xl text-base font-bold shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2">
                                        {isEnrolling ? <><Loader2 size={18} className="animate-spin" /> Enrolling...</> : isEnrolled ? <><ArrowRight size={18} /> Continue Learning</> : isPaidCourse ? <><CreditCard size={18} /> Buy {purchaseType === 'COMBO' ? 'Combo' : 'Now'} — ₹{finalPrice}</> : <><PlayCircle size={18} /> Enroll Course</>}
                                    </Button>
                                )}

                                {progressPercentage === 100 && playlist.has_certificate && (
                                     <Button 
                                         onClick={handleClaimCertificate} 
                                         disabled={isClaiming} 
                                         className="w-full h-14 rounded-2xl text-base font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
                                     >
                                         {isClaiming ? <><Loader2 size={18} className="animate-spin" /> Claiming...</> : userCertificates.some((c: any) => c.playlistId === playlist.id || c.playlist_id === playlist.id) ? <><Award size={18} /> View Certificate</> : <><Award size={18} /> Claim Certificate</>}
                                     </Button>
                                )}
                                <Button 
                                    variant="outline" 
                                    onClick={handleWishlist}
                                    className={`w-full h-14 rounded-2xl text-base font-bold bg-white transition-all border-slate-200 ${isWishlisted ? 'border-primary text-primary bg-primary/5' : 'hover:bg-slate-50'}`}
                                >
                                    {isWishlisted ? 'Saved' : 'Wishlist'}
                                </Button>
                            </div>

                            {user && isEnrolled && (
                                <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 space-y-3">
                                    <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
                                        <span>Your Progress</span>
                                        <span className="text-primary">{Math.round(progressPercentage)}%</span>
                                    </div>
                                    <Progress value={progressPercentage} className="h-1.5 bg-slate-200" />
                                </div>
                            )}

                            <div className="space-y-4 pt-4 border-t border-slate-50">
                                <h3 className="font-bold text-slate-900 flex items-center gap-2 tracking-tight"><Award size={16} className="text-primary" /> This course includes:</h3>
                                <ul className="space-y-3 text-sm text-slate-600 font-medium">
                                    <li className="flex items-center gap-3"><PlayCircle size={14} className="text-slate-400" /> <span>{videos.length} HD video lectures</span></li>
                                    {pdfs.length > 0 && <li className="flex items-center gap-3"><FileText size={14} className="text-slate-400" /> <span>{pdfs.length} Downloadable resources</span></li>}
                                    <li className="flex items-center gap-3"><ShieldCheck size={14} className="text-slate-400" /> <span>Lifetime access to content</span></li>
                                    <li className="flex items-center gap-3"><Globe size={14} className="text-slate-400" /> <span>Access on mobile and TV</span></li>
                                </ul>
                            </div>

                             <div className="flex items-center justify-center gap-10 pt-4 border-t border-slate-50">
                                <button onClick={handleShare} className="flex flex-col items-center gap-1 hover:text-primary transition-colors group" aria-label="Share this course">
                                    <Share2 size={20} className="group-hover:scale-110 transition-transform" /> 
                                    <span className="text-[10px] uppercase font-black tracking-widest opacity-60">Share</span>
                                </button>
                                <button onClick={handleWishlist} className={`flex flex-col items-center gap-1 transition-all group ${isWishlisted ? 'text-red-500' : 'hover:text-red-500'}`} aria-label="Add to wishlist">
                                    <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} className="group-hover:scale-110 transition-transform" /> 
                                    <span className="text-[10px] uppercase font-black tracking-widest opacity-60">Wishlist</span>
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </aside>

                <div className="lg:col-span-8 order-2 lg:order-1 space-y-10 px-4 sm:px-0 mt-8 lg:mt-0">

                    <div className="space-y-8">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-8 bg-primary rounded-full" />
                            <h2 className="text-2xl font-black tracking-tight uppercase">Course Curriculum</h2>
                        </div>
                        
                        <Tabs defaultValue="videos" className="w-full">
                            <TabsList className="flex gap-2 w-max h-auto bg-slate-100/50 p-1.5 mb-8 rounded-2xl border border-slate-200/60 overflow-x-auto no-scrollbar">
                                <TabsTrigger value="videos" className="rounded-xl h-10 px-6 font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all text-xs uppercase tracking-widest">Videos ({videos.length})</TabsTrigger>
                                <TabsTrigger value="resources" className="rounded-xl h-10 px-6 font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm transition-all text-xs uppercase tracking-widest">Resources ({pdfs.length})</TabsTrigger>
                            </TabsList>

                            <TabsContent value="videos" className="mt-0 outline-none">
                                <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                                    {videos.map((video, idx) => {
                                        const isCompleted = progress.find(p => p.video_id === video.id)?.completed;
                                        return (
                                             <div
                                                key={video.id}
                                                onClick={() => handleVideoClick(video.id)}
                                                className="w-full group bg-white border border-slate-100 rounded-[2rem] p-5 flex items-center gap-4 text-left hover:border-primary/40 hover:shadow-xl transition-all duration-300 cursor-pointer"
                                                role="button"
                                                tabIndex={0}
                                                aria-label={`Play video: ${video.title}`}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault();
                                                        handleVideoClick(video.id);
                                                    }
                                                }}
                                            >
                                                <div className="w-12 h-12 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center font-black text-slate-300 group-hover:text-primary group-hover:bg-primary/5 transition-all shrink-0" aria-hidden="true">{idx + 1}</div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug">{video.title}</h3>
                                                    <div className="flex items-center gap-3 mt-1.5">
                                                        <span className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest"><PlayCircle size={10} aria-hidden="true" /> {formatDuration(video.duration)}</span>
                                                        {isCompleted && (
                                                            <Badge className="bg-green-50 text-green-600 border-0 h-5 px-2 flex items-center gap-1">
                                                                <CheckCircle size={10} fill="currentColor" className="text-white" aria-hidden="true" />
                                                                <span className="text-[9px] uppercase font-black tracking-widest">Completed</span>
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="shrink-0 p-2 text-slate-200 group-hover:text-primary group-hover:scale-110 transition-all"><PlayCircle size={24} aria-hidden="true" /></div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </TabsContent>

                            <TabsContent value="resources" className="mt-0 outline-none space-y-4">
                                {pdfs.length > 0 ? (
                                    pdfs.map((pdf) => (
                                         <div
                                            key={pdf.id}
                                            onClick={() => navigate.push(`/pdf/${pdf.id}`)}
                                            className="w-full group bg-white border border-slate-100 rounded-[2rem] p-5 flex items-center gap-4 text-left hover:border-primary/40 hover:shadow-xl transition-all cursor-pointer"
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`Open resource: ${pdf.title}`}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    navigate.push(`/pdf/${pdf.id}`);
                                                }
                                            }}
                                        >
                                            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center shrink-0 border border-red-100" aria-hidden="true"><FileText size={20} /></div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors truncate leading-snug">{pdf.title}</h3>
                                                <p className="text-[10px] text-slate-400 mt-1 uppercase font-black tracking-widest">Digital Resource · PDF Document</p>
                                            </div>
                                            <Button variant="ghost" className="rounded-xl h-10 px-4 font-black text-[10px] uppercase tracking-widest bg-slate-50" aria-label={`Open ${pdf.title} PDF`}>Open</Button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-20 border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/30">
                                        <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                                            <FileText className="w-8 h-8 text-slate-300" />
                                        </div>
                                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No study resources found for this course.</p>
                                    </div>
                                )}
                            </TabsContent>

                        </Tabs>
                    </div>
                </div>

            <Dialog open={isLimitModalOpen} onOpenChange={setIsLimitModalOpen}>
                <DialogContent className="rounded-[2.5rem] border-slate-100 shadow-2xl bg-white p-8 max-w-sm">
                    <DialogHeader className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 flex items-center justify-center text-amber-600">
                            <ShieldCheck size={32} />
                        </div>
                        <DialogTitle className="text-xl font-bold text-slate-900">Enrollment Limit Reached</DialogTitle>
                        <DialogDescription className="text-slate-500 font-medium text-sm leading-relaxed text-center">
                            You can only enroll in up to **6 courses** at a time. Please unenroll from another course to start this one.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex flex-col gap-2 pt-4">
                        <Button 
                            className="w-full h-12 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/10"
                            onClick={() => {
                                setIsLimitModalOpen(false);
                                navigate.push('/dashboard');
                            }}
                        >
                            Go to Dashboard
                        </Button>
                        <Button 
                            variant="ghost" 
                            className="w-full h-12 rounded-xl font-bold text-slate-500 hover:bg-slate-50 w-full"
                            onClick={() => setIsLimitModalOpen(false)}
                        >
                            Maybe Later
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isOtpModalOpen} onOpenChange={setIsOtpModalOpen}>
                <DialogContent className="rounded-[2rem] bg-slate-900 border border-slate-800 text-white max-w-md p-6 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 -z-10" />
                    
                    {!otpSent ? (
                        <div className="flex flex-col items-center text-center space-y-4 pt-4">
                            <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center text-primary border border-primary/20 shadow-lg shadow-primary/5">
                                <ShieldCheck size={32} />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">Enrollment Safeguard</DialogTitle>
                                <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                    You are about to enroll in this course. 
                                </p>
                            </div>
                            <div className="bg-slate-800/40 p-3 rounded-2xl border border-slate-800/50 w-full text-left">
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Send verification code to:</p>
                                <p className="text-xs font-bold text-white flex items-center gap-1.5 break-all">
                                    {user?.email || 'Your registered email'}
                                </p>
                            </div>
                            <div className="flex flex-col w-full gap-2 pt-2">
                                <Button 
                                    className="w-full h-11 rounded-xl bg-primary hover:bg-primary/95 text-white font-black flex items-center justify-center gap-1.5 shadow-lg shadow-primary/10 active:scale-95 transition-all"
                                    onClick={handleSendOtp}
                                    disabled={isSendingOtp}
                                >
                                    {isSendingOtp ? <><Loader2 className="animate-spin mr-1.5" size={16} /> Sending...</> : "Send OTP Verification"}
                                </Button>
                                <Button 
                                    variant="ghost" 
                                    className="w-full h-11 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 font-black text-xs"
                                    onClick={() => setIsOtpModalOpen(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-center space-y-4 pt-4">
                            <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center text-primary border border-primary/20 shadow-lg shadow-primary/5">
                                <ShieldCheck size={32} />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">Verify Your Identity</DialogTitle>
                                <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                    We've sent a 6-digit verification code to your email to confirm securely.
                                </p>
                            </div>

                            <div className="space-y-2 w-full pt-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1 text-left block">Enter 6-Digit Code</label>
                                <input 
                                    type="text"
                                    maxLength={6}
                                    placeholder="000000"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                    className="w-full h-12 bg-slate-800/80 border border-slate-700/80 rounded-xl text-center text-2xl font-black tracking-[10px] text-white focus:outline-none focus:border-primary/60 transition-colors"
                                />
                            </div>

                            <div className="flex flex-col w-full gap-2 pt-2">
                                <Button 
                                    className="w-full h-11 rounded-xl bg-primary hover:bg-primary/95 text-white font-black flex items-center justify-center gap-1.5 shadow-lg shadow-primary/10 active:scale-95 transition-all"
                                    onClick={handleConfirmEnroll}
                                    disabled={isEnrolling || otp.length !== 6}
                                >
                                    {isEnrolling ? <><Loader2 className="animate-spin mr-1.5" size={16} /> Verifying...</> : "Confirm Enrollment"}
                                </Button>
                                <Button 
                                    variant="ghost" 
                                    className="w-full h-11 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 font-black text-xs"
                                    onClick={() => setOtpSent(false)}
                                >
                                    Back
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* ═══ PAYMENT METHOD MODAL ═══ */}
            <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
                <DialogContent className="rounded-[2rem] bg-slate-900 border border-slate-800 text-white max-w-md p-6 max-h-[95vh] overflow-y-auto">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 -z-10" />

                    {paymentStep === 'choose' && (
                        <div className="flex flex-col items-center text-center space-y-4 pt-2">
                            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                                <CreditCard size={28} />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">
                                    {purchaseType === 'COMBO' ? 'Buy Course + Internship Combo' : 'Choose Payment Method'}
                                </DialogTitle>
                                <p className="text-xs text-slate-400 font-medium">
                                    Pay <span className="text-white font-bold">₹{finalPrice}</span> for <span className="text-primary font-bold">{playlist.title}{purchaseType === 'COMBO' ? ' + Internship' : ''}</span>
                                </p>
                                {couponResult?.valid && (
                                    <p className="text-[10px] text-emerald-400 font-bold">Coupon {couponCode} applied — {couponResult.discount_type === 'PERCENTAGE' ? `${couponResult.discount_value}% OFF` : `₹${couponResult.discount_amount} OFF`}</p>
                                )}
                            </div>

                            <div className="w-full space-y-3 pt-2">
                                {(!paymentConfig || paymentConfig.payment_method !== 'MANUAL') && (
                                    <Button onClick={handleRazorpayPayment} disabled={isProcessingPayment}
                                        className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20 transition-all">
                                        {isProcessingPayment ? <Loader2 size={18} className="animate-spin" /> : <IndianRupee size={18} />}
                                        Pay Online (Razorpay)
                                    </Button>
                                )}

                                {(!paymentConfig || paymentConfig.payment_method !== 'RAZORPAY') && (
                                    <Button onClick={() => setPaymentStep('manual')}
                                        className="w-full h-14 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold flex items-center justify-center gap-3 transition-all">
                                        <Upload size={18} />
                                        Manual Payment (Screenshot)
                                    </Button>
                                )}

                                <Button variant="ghost" onClick={() => setIsPaymentModalOpen(false)}
                                    className="w-full h-11 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 font-bold text-xs">
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    )}

                    {paymentStep === 'free_info' && (
                        <div className="flex flex-col items-center text-center space-y-4 pt-2">
                            <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 border border-emerald-500/20 shrink-0">
                                <Sparkles size={28} />
                            </div>
                            <div className="space-y-1 shrink-0">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">Free Enrollment Details</DialogTitle>
                                <p className="text-xs text-slate-400 font-medium">
                                    You are enrolling for free using coupon <span className="text-emerald-400 font-bold">{couponCode}</span>
                                </p>
                            </div>

                            {/* Warning Box */}
                            <div className="w-full bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-left flex gap-2.5 items-start shrink-0">
                                <Info size={16} className="text-amber-400 shrink-0 mt-0.5" />
                                <div className="space-y-0.5">
                                    <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Name Verification Warning</p>
                                    <p className="text-[11px] text-amber-200/90 leading-normal font-medium font-sans">
                                        The name you enter below will be printed exactly as-is on your course completion certificate and internship offer letter. Please verify spelling.
                                    </p>
                                </div>
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                                <Input value={manualFullName} onChange={e => setManualFullName(e.target.value)}
                                    placeholder="Enter your full name"
                                    className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold focus:border-emerald-500/50" />
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Phone Number</label>
                                <Input value={manualPhone} onChange={e => setManualPhone(e.target.value)}
                                    placeholder="Enter your phone number"
                                    className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold focus:border-emerald-500/50" />
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Email</label>
                                <Input value={manualEmail} onChange={e => setManualEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold focus:border-emerald-500/50" />
                            </div>

                            <div className="w-full space-y-2 pt-2 shrink-0">
                                <Button disabled={!manualFullName.trim() || !manualPhone.trim() || isProcessingPayment} onClick={handleFreeEnroll}
                                    className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all shadow-lg shadow-emerald-500/10 active:scale-95">
                                    {isProcessingPayment ? <><Loader2 size={16} className="animate-spin mr-2" /> Enrolling...</> : 'Enroll Now'}
                                </Button>
                                <Button variant="ghost" onClick={() => setIsPaymentModalOpen(false)}
                                    className="w-full h-11 rounded-xl text-slate-400 hover:text-white font-bold text-xs">
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    )}

                    {paymentStep === 'manual' && (
                        <div className="flex flex-col items-center text-center space-y-4 pt-2">
                            <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-400 border border-amber-500/20 shrink-0">
                                <Upload size={28} />
                            </div>
                            <div className="space-y-1 shrink-0">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">Manual Payment</DialogTitle>
                                <p className="text-xs text-slate-400 font-medium">
                                    Transfer <span className="text-white font-bold">₹{finalPrice}</span> via UPI/Bank and upload screenshot
                                </p>
                            </div>

                            <div className="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-left space-y-2 shrink-0">
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Payment Details</p>
                                <p className="text-sm text-white font-bold">UPI: {paymentConfig?.upi_id || 'hexacore@upi'}</p>
                                {paymentConfig?.payment_instructions && (
                                    <p className="text-xs text-slate-300">{paymentConfig.payment_instructions}</p>
                                )}
                                <p className="text-[10px] text-slate-400">Or contact admin for bank details</p>
                            </div>

                            {paymentConfig?.qr_image_url && (
                                <div className="w-full flex flex-col items-center gap-2 shrink-0">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Scan QR Code to Pay</p>
                                    <img src={paymentConfig.qr_image_url} alt="Payment QR Code" className="w-48 h-48 rounded-xl border border-slate-700 object-contain bg-white p-2" />
                                </div>
                            )}

                            {/* Warning Box */}
                            <div className="w-full bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-left flex gap-2.5 items-start shrink-0">
                                <Info size={16} className="text-amber-400 shrink-0 mt-0.5" />
                                <div className="space-y-0.5">
                                    <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Name Verification Warning</p>
                                    <p className="text-[11px] text-amber-200/90 leading-normal font-medium">
                                        The name you enter below will be printed exactly as-is on your course completion certificate and internship offer letter. Please verify spelling.
                                    </p>
                                </div>
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                                <Input value={manualFullName} onChange={e => setManualFullName(e.target.value)}
                                    placeholder="Enter your full name"
                                    className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold focus:border-amber-500/50" />
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Phone Number</label>
                                <Input value={manualPhone} onChange={e => setManualPhone(e.target.value)}
                                    placeholder="Enter your phone number"
                                    className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold focus:border-amber-500/50" />
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Email</label>
                                <Input value={manualEmail} onChange={e => setManualEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold focus:border-amber-500/50" />
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Transaction / Reference ID</label>
                                <Input value={manualTransactionId} onChange={e => setManualTransactionId(e.target.value)}
                                    placeholder="Enter your UPI/Bank reference ID"
                                    className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold focus:border-amber-500/50" />
                            </div>

                            <div className="w-full text-left space-y-2 shrink-0">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Upload Screenshot</label>
                                <input type="file" accept="image/*" onChange={e => setManualScreenshot(e.target.files?.[0] || null)}
                                    className="w-full text-sm text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary file:text-white file:font-bold file:text-xs cursor-pointer bg-slate-800/80 border border-slate-700/50 p-2 rounded-xl" />
                                {manualScreenshot && <p className="text-xs text-emerald-400 font-bold">✓ {manualScreenshot.name}</p>}
                            </div>

                            <div className="w-full space-y-2 pt-2 shrink-0">
                                <Button disabled={!manualScreenshot || !manualTransactionId.trim() || !manualFullName.trim() || !manualPhone.trim() || isProcessingPayment} onClick={handleManualPayment}
                                    className="w-full h-12 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold transition-all shadow-lg shadow-primary/10 active:scale-95">
                                    {isProcessingPayment ? <><Loader2 size={16} className="animate-spin mr-2" /> Submitting...</> : 'Submit for Verification'}
                                </Button>
                                <Button variant="ghost" onClick={() => setPaymentStep('choose')}
                                    className="w-full h-11 rounded-xl text-slate-400 hover:text-white font-bold text-xs">
                                    ← Back
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
            </div>
        </div>
    );
}
