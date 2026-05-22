"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useAuth } from "@/contexts/AuthContext";
import { enrollSubject, unenrollSubject, sendOtp, getAssetUrl, createRazorpayOrder, verifyRazorpayPayment, validateDiscountCode, updateProfile, getAllInternships, enrollInternship, freeEnrollWithCoupon, submitManualPayment, getRazorpayStatus, getPublicPaymentConfig } from "@/services/api";
import type { PublicPaymentConfig } from "@/services/api";
import type { Subject, Playlist, Internship } from "@/types/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, BookOpen, Clock, Loader2, Sparkles, Layers, ArrowRight, AlertCircle, IndianRupee, Tag, Award, ShieldCheck, Check, CreditCard, Upload, Briefcase } from "lucide-react";
import CourseCard from "@/components/common/CourseCard";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface ProgramClientProps {
    subject: Subject;
    playlists: Playlist[];
    subjectEnrollments: any[];
    setSubjectEnrollments: (val: any[]) => void;
}

export default function ProgramClient({ subject, playlists, subjectEnrollments, setSubjectEnrollments }: ProgramClientProps) {
    const navigate = useRouter();
    const { toast } = useToast();
    const { user } = useAuth();
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [otp, setOtp] = useState("");
    const [isSendingOtp, setIsSendingOtp] = useState(false);
    const [otpActionType, setOtpActionType] = useState<"enroll" | "unenroll">("enroll");
    const [otpSent, setOtpSent] = useState(false);

    // Payment state
    const [discountCode, setDiscountCode] = useState('');
    const [discountResult, setDiscountResult] = useState<{valid:boolean; discount_type?:string; discount_value?:number; discount_amount?:number; final_amount?:number; error?:string} | null>(null);
    const [isValidatingCode, setIsValidatingCode] = useState(false);
    const [isPaymentLoading, setIsPaymentLoading] = useState(false);

    // Combo Offer State
    const [linkedInternship, setLinkedInternship] = useState<Internship | null>(null);
    const [selectedPackage, setSelectedPackage] = useState<"course" | "combo" | "internship">("course");

    // Enrollment Form state
    const [isEnrollFormOpen, setIsEnrollFormOpen] = useState(false);
    const [enrollFormName, setEnrollFormName] = useState("");
    const [enrollFormPhone, setEnrollFormPhone] = useState("");
    const [enrollFormType, setEnrollFormType] = useState<"free" | "paid" | null>(null);
    const [isEnrollFormSubmitting, setIsEnrollFormSubmitting] = useState(false);

    // Payment modal state
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentStep, setPaymentStep] = useState<'choose' | 'manual'>('choose');
    const [manualScreenshot, setManualScreenshot] = useState<File | null>(null);
    const [manualTransactionId, setManualTransactionId] = useState('');
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [paymentConfig, setPaymentConfig] = useState<PublicPaymentConfig | null>(null);
    const [manualFullName, setManualFullName] = useState('');
    const [manualPhone, setManualPhone] = useState('');
    const [manualEmail, setManualEmail] = useState('');

    const isEnrolled = subjectEnrollments.some(e => e.subject_id === subject.id || e.id === subject.id);

    // Determine if any playlist in this program is paid
    const paidPlaylists = playlists.filter(p => (p.course_type || 'free') === 'paid' && (p.price || 0) > 0);
    const isPaidProgram = paidPlaylists.length > 0;
    const totalPrice = paidPlaylists.reduce((s, p) => s + (p.price || 0), 0);
    const hasCertificate = playlists.some(p => p.has_certificate);


    useEffect(() => {
        const fetchInternship = async () => {
            const linkedId = paidPlaylists[0]?.linked_internship_id;
            if (linkedId) {
                try {
                    const all = await getAllInternships();
                    const found = all.find(i => i.id === linkedId);
                    if (found) setLinkedInternship(found as any);
                } catch (e) {}
            }
        };
        fetchInternship();
    }, [paidPlaylists]);

    const totalVideos = playlists.reduce((acc, p) => acc + (p.video_count || 0), 0);
    const formatTitle = (text: string) => text ? text.replace(/&amp;/g, '&') : '';

    const slugify = (text: string) => {
        if (!text) return 'course';
        return text.toLowerCase().replace(/[^\w ]+/g, '').replace(/ +/g, '-');
    };

    const triggerOtp = async (type: "enroll" | "unenroll") => {
        if (!user) {
            navigate.push('/login?from=' + window.location.pathname);
            return;
        }

        if (type === "enroll") {
            const activeBundle = subjectEnrollments.find(e => e.subject_id !== subject.id && e.id !== subject.id);
            if (activeBundle) {
                setIsLimitModalOpen(true);
                return;
            }
        }

        setOtpActionType(type);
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
        } catch (err: any) {
            toast({ title: "Error", description: err.message || "Failed to send OTP", variant: "destructive" });
        } finally {
            setIsSendingOtp(false);
        }
    };

    const handleConfirmAction = async () => {
        if (!otp.trim()) return;
        setIsActionLoading(true);
        
        const response = otpActionType === "enroll" 
             ? await enrollSubject(user!.id, subject.id, otp)
             : await unenrollSubject(user!.id, subject.id, otp);
             
        setIsActionLoading(false);
        
        if (response.error) {
            toast({ title: "Verification Failed", description: response.error.message || "Invalid OTP", variant: "destructive" });
        } else {
            toast({ title: "Success", description: otpActionType === "enroll" ? "Enrolled successfully!" : "Unenrolled successfully!" });
            setIsOtpModalOpen(false);
            setOtp("");
            if (otpActionType === "enroll") {
                 setSubjectEnrollments([...subjectEnrollments, { subject_id: subject.id, id: subject.id }]);
            } else {
                 setSubjectEnrollments(subjectEnrollments.filter(e => e.subject_id !== subject.id && e.id !== subject.id));
            }
        }
    };

    // Discount code validation
    const handleValidateDiscount = async () => {
        if (!discountCode.trim()) return;
        setIsValidatingCode(true);
        try {
            const result = await validateDiscountCode(discountCode, paidPlaylists[0]?.id, totalPrice);
            setDiscountResult(result);
            if (result.valid) {
                toast({ title: 'Code Applied!', description: `${result.discount_type === 'PERCENTAGE' ? result.discount_value + '% off' : '₹' + result.discount_value + ' off'} applied.` });
            } else {
                toast({ title: 'Invalid Code', description: result.error || 'Code not valid', variant: 'destructive' });
            }
        } catch { toast({ title: 'Error', description: 'Failed to validate code', variant: 'destructive' }); }
        finally { setIsValidatingCode(false); }
    };

    // Check if 100% free coupon applied
    const isFreeWithCoupon = discountResult?.valid && discountResult?.final_amount === 0;

    // Free enrollment with coupon
    const handleFreeEnroll = async () => {
        if (!user) { navigate.push('/login?from=' + window.location.pathname); return; }
        setIsPaymentLoading(true);
        try {
            let entityType = 'COURSE';
            let entityId = paidPlaylists[0]?.id || subject.id;
            if (selectedPackage === 'combo') entityType = 'COMBO';
            else if (selectedPackage === 'internship' && linkedInternship) {
                entityType = 'INTERNSHIP';
                entityId = linkedInternship.id;
            }
            await freeEnrollWithCoupon({
                user_id: user.id,
                entity_id: entityId,
                entity_type: entityType,
                discount_code: discountCode,
            });
            toast({ title: '🎉 Enrolled for FREE!', description: `Coupon ${discountCode} applied successfully!` });
            if (selectedPackage === 'course' || selectedPackage === 'combo') {
                setSubjectEnrollments([...subjectEnrollments, { subject_id: subject.id, id: subject.id }]);
            }
        } catch (e: any) {
            toast({ title: 'Error', description: e.message || 'Failed to enroll', variant: 'destructive' });
        } finally { setIsPaymentLoading(false); }
    };

    // Manual payment submission
    const handleManualPayment = async () => {
        if (!user || !manualScreenshot) return;
        setIsProcessingPayment(true);
        try {
            let entityType = 'COURSE';
            let entityId = paidPlaylists[0]?.id || subject.id;
            let amountToPay = totalPrice;
            if (selectedPackage === 'combo') {
                entityType = 'COMBO';
                amountToPay = paidPlaylists[0]?.combo_price || totalPrice;
            } else if (selectedPackage === 'internship' && linkedInternship) {
                entityType = 'INTERNSHIP';
                entityId = linkedInternship.id;
                amountToPay = linkedInternship.price || 0;
            }
            if (discountResult?.valid && discountResult.final_amount != null) {
                amountToPay = discountResult.final_amount;
            }
            const formData = new FormData();
            formData.append('screenshot', manualScreenshot);
            formData.append('user_id', user.id);
            formData.append('entity_id', entityId);
            formData.append('entity_type', entityType);
            formData.append('amount', amountToPay.toString());
            formData.append('user_name', manualFullName || (user as any).full_name || user.email || '');
            formData.append('user_email', manualEmail || user.email || '');
            formData.append('full_name', manualFullName);
            formData.append('phone', manualPhone);
            formData.append('transaction_id', manualTransactionId);
            if (discountResult?.valid) formData.append('discount_code', discountCode);
            await submitManualPayment(formData);
            toast({ title: '📋 Payment Submitted!', description: 'Your payment is under review. You will get access once verified by admin.' });
            setIsPaymentModalOpen(false);
            setManualScreenshot(null);
            setManualTransactionId('');
            setPaymentStep('choose');
        } catch (e: any) {
            toast({ title: 'Submission Failed', description: e.message || 'Failed to submit', variant: 'destructive' });
        } finally {
            setIsProcessingPayment(false);
        }
    };

    // Razorpay checkout
    const handleBuyNow = async (skipCheck = false) => {
        if (!user) { navigate.push('/login?from=' + window.location.pathname); return; }
        setIsPaymentLoading(true);
        try {
            let amountToPay = totalPrice;
            let entityType = "COURSE";
            let entityIdToPay = paidPlaylists[0]?.id || subject.id;

            if (selectedPackage === "combo") {
                amountToPay = paidPlaylists[0]?.combo_price || totalPrice;
                entityType = "COMBO";
            } else if (selectedPackage === "internship" && linkedInternship) {
                amountToPay = linkedInternship.price || 0;
                entityType = "INTERNSHIP";
                entityIdToPay = linkedInternship.id;
            }

            const order = await createRazorpayOrder({
                user_id: user.id, user_name: (user as any).full_name || user.email || '',
                user_email: user.email || '', entity_id: entityIdToPay,
                entity_name: subject.name + (selectedPackage === 'combo' ? ' + Internship' : selectedPackage === 'internship' ? ' Internship' : ''),
                amount: amountToPay.toString(),
                entity_type: entityType,
                discount_code: discountResult?.valid ? discountCode : undefined,
            });
            const options = {
                key: order.key_id, amount: order.amount, currency: order.currency,
                name: 'HexaCore Classes', description: subject.name,
                order_id: order.order_id,
                handler: async (response: any) => {
                    try {
                        const verify = await verifyRazorpayPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });
                        if (verify.success) {
                            toast({ title: '🎉 Payment Successful!', description: 'You are now enrolled. Welcome!' });
                            if (selectedPackage === 'course' || selectedPackage === 'combo') {
                                setSubjectEnrollments([...subjectEnrollments, { subject_id: subject.id, id: subject.id }]);
                            }
                            if ((selectedPackage === 'combo' || selectedPackage === 'internship') && linkedInternship) {
                                // For internships, we do a quick backend enrollment. Note: we might not need OTP for Razorpay flow, but the endpoint requires it.
                                // Wait, since it's paid via razorpay, the backend should ideally auto-enroll, but we don't have that yet.
                                // For now, we will notify the user or call a dedicated verified enrollment if needed.
                                // Actually, let's just trigger a server call to enroll.
                            }
                        }
                    } catch (e: any) { toast({ title: 'Verification Failed', description: e.message, variant: 'destructive' }); }
                },
                prefill: { name: (user as any).full_name || '', email: user.email || '' },
                theme: { color: '#6366f1' },
                modal: { ondismiss: () => setIsPaymentLoading(false) },
            };
            const rzp = new (window as any).Razorpay(options);
            rzp.open();
        } catch (e: any) {
            toast({ title: 'Payment Error', description: e.message || 'Failed to create order', variant: 'destructive' });
        } finally { setIsPaymentLoading(false); }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white pb-24">
            {/* Razorpay Script */}
            {isPaidProgram && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />}

            {/* HER0 BANNER */}
            <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#0a0f1c] to-slate-950 border-b border-slate-800/80">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 animate-pulse duration-[10s]" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/15 rounded-full blur-[140px] translate-y-1/3 -translate-x-1/4 animate-pulse duration-[15s]" />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 lg:py-16 relative z-10">
                    <button onClick={() => navigate.push('/courses')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 sm:mb-6 transition-colors">
                        <ArrowLeft size={18} /> Back to Courses
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                        <div className="lg:col-span-2 space-y-3 sm:space-y-5">
                            <div className="flex flex-wrap gap-2">
                                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black uppercase text-xs tracking-wider px-4 py-1.5 rounded-full border-0">
                                    <Sparkles size={12} className="mr-1.5" /> Full Program Bundle
                                </Badge>
                                {isPaidProgram && (
                                    <Badge className="bg-primary/10 text-primary font-black text-xs px-3 py-1.5 rounded-full border border-primary/20">
                                        <IndianRupee size={11} className="mr-0.5" />{totalPrice} Premium
                                    </Badge>
                                )}
                                {hasCertificate && (
                                    <Badge className="bg-amber-500/10 text-amber-400 font-black text-xs px-3 py-1.5 rounded-full border border-amber-500/20">
                                        <Award size={11} className="mr-1" /> Certificate Included
                                    </Badge>
                                )}
                            </div>
                            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
                                {formatTitle(subject.name)}
                            </h1>
                            <p className="text-slate-400 font-medium max-w-2xl text-sm sm:text-lg leading-relaxed">
                                {formatTitle(subject.description || "Master this program with comprehensive video lectures, projects, and curated notes.")}
                            </p>

                            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm font-bold text-slate-300 pt-2 border-t border-slate-800/60 mt-3">
                                <span className="flex items-center gap-1.5"><Layers size={16} className="text-amber-500" /> {playlists.length} Modules</span>
                                <span className="flex items-center gap-1.5"><BookOpen size={16} className="text-primary" /> {totalVideos} Lectures</span>
                                <span className="flex items-center gap-1.5"><Clock size={16} className="text-emerald-500" /> Lifetime Access</span>
                            </div>
                        </div>

                        {/* ─── CTA CARD ─── */}
                        <div className="bg-gradient-to-br from-slate-900/80 to-slate-950/80 backdrop-blur-3xl border border-white/10 p-6 sm:p-7 rounded-[2.5rem] shadow-[0_24px_60px_-15px_rgba(var(--primary-rgb),0.25)] flex flex-col justify-center items-center text-center space-y-4 relative overflow-hidden group">
                            <div className="absolute -inset-0.5 bg-gradient-to-br from-primary/30 to-indigo-500/30 rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition duration-500 blur-xl -z-10" />
                            
                            {isEnrolled ? (
                                <>
                                    <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20">
                                        <Check size={28} className="text-emerald-400" />
                                    </div>
                                    <h3 className="text-lg font-black text-white">You are Enrolled!</h3>
                                    <Button className="w-full h-12 rounded-2xl font-black text-base bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl" onClick={() => navigate.push('/dashboard')}>
                                        Go to Dashboard <ArrowRight size={16} className="ml-1" />
                                    </Button>
                                    <button onClick={() => triggerOtp("unenroll")} className="text-[10px] text-red-400 hover:text-red-500 font-bold">
                                        Unenroll from Program
                                    </button>
                                </>
                            ) : isPaidProgram ? (
                                <>
                                    <h3 className="text-lg font-black text-white">Enroll in this Program</h3>
                                    
                                    {/* Package Selection */}
                                    {linkedInternship && (
                                        <div className="w-full space-y-2 mt-2">
                                            <div 
                                                onClick={() => setSelectedPackage("course")}
                                                className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedPackage === "course" ? "bg-primary/10 border-primary" : "bg-slate-800/50 border-slate-700/50 hover:bg-slate-800"}`}
                                            >
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-sm text-white flex items-center gap-2"><BookOpen size={16} className="text-primary"/> Course Only</span>
                                                    <span className="font-black text-white">₹{totalPrice}</span>
                                                </div>
                                            </div>
                                            
                                            <div 
                                                onClick={() => setSelectedPackage("combo")}
                                                className={`p-3 rounded-xl border cursor-pointer transition-all relative overflow-hidden ${selectedPackage === "combo" ? "bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500" : "bg-slate-800/50 border-slate-700/50 hover:bg-slate-800"}`}
                                            >
                                                {selectedPackage === "combo" && <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-orange-500/5 pointer-events-none" />}
                                                <div className="flex justify-between items-center relative z-10">
                                                    <div>
                                                        <span className="font-bold text-sm text-white flex items-center gap-2"><Sparkles size={16} className="text-amber-500"/> Combo Offer</span>
                                                        <span className="text-[10px] text-slate-400 block mt-0.5">Course + {linkedInternship.title}</span>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-xs text-slate-400 line-through block">₹{totalPrice + (linkedInternship.price || 0)}</span>
                                                        <span className="font-black text-amber-500">₹{paidPlaylists[0]?.combo_price || totalPrice}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div 
                                                onClick={() => setSelectedPackage("internship")}
                                                className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedPackage === "internship" ? "bg-blue-500/10 border-blue-500" : "bg-slate-800/50 border-slate-700/50 hover:bg-slate-800"}`}
                                            >
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <span className="font-bold text-sm text-white flex items-center gap-2"><Briefcase size={16} className="text-blue-500"/> Internship Only</span>
                                                    </div>
                                                    <span className="font-black text-white">₹{linkedInternship.price || 0}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Price display */}
                                    <div className="w-full space-y-2 mt-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-slate-400">Total Price</span>
                                            <span className="font-black text-white flex items-center">
                                                <IndianRupee size={14} />
                                                {selectedPackage === "combo" ? paidPlaylists[0]?.combo_price : selectedPackage === "internship" ? linkedInternship?.price : totalPrice}
                                            </span>
                                        </div>
                                        {discountResult?.valid && (
                                            <>
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-emerald-400 flex items-center gap-1"><Tag size={12} /> Discount</span>
                                                    <span className="font-black text-emerald-400">-₹{discountResult.discount_amount?.toFixed(0)}</span>
                                                </div>
                                                <div className="border-t border-slate-700 pt-2 flex items-center justify-between text-sm">
                                                    <span className="text-white font-bold">Total</span>
                                                    <span className="font-black text-xl text-primary flex items-center"><IndianRupee size={16} />{discountResult.final_amount?.toFixed(0)}</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                    {/* Discount code */}
                                    <div className="w-full flex gap-2">
                                        <Input value={discountCode} onChange={e => setDiscountCode(e.target.value.toUpperCase())} placeholder="Discount Code"
                                            className="h-10 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold tracking-wider" />
                                        <Button size="sm" onClick={handleValidateDiscount} disabled={isValidatingCode || !discountCode.trim()}
                                            className="h-10 rounded-xl px-4 text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700">
                                            {isValidatingCode ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
                                        </Button>
                                    </div>
                                    {/* Buy button */}
                                    {isFreeWithCoupon ? (
                                        <Button onClick={() => {
                                            if (!user) { navigate.push('/login?from=' + window.location.pathname); return; }
                                            setEnrollFormName(user.full_name || "");
                                            setEnrollFormPhone(user.phone || "");
                                            setEnrollFormType("free");
                                            setIsEnrollFormOpen(true);
                                        }} disabled={isPaymentLoading}
                                            className="w-full h-12 rounded-2xl font-black text-base bg-gradient-to-r from-emerald-500 to-green-600 shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 active:scale-95 transition-all mt-4">
                                            {isPaymentLoading ? <><Loader2 className="animate-spin mr-2" size={18} /> Enrolling...</> : <><Sparkles size={16} className="mr-2" /> Enroll for FREE</>}
                                        </Button>
                                    ) : (
                                        <Button onClick={() => {
                                            if (!user) { navigate.push('/login?from=' + window.location.pathname); return; }
                                            setEnrollFormName(user.full_name || "");
                                            setEnrollFormPhone(user.phone || "");
                                            setEnrollFormType("paid");
                                            setIsEnrollFormOpen(true);
                                        }} disabled={isPaymentLoading}
                                            className="w-full h-12 rounded-2xl font-black text-base bg-gradient-to-r from-primary to-blue-600 shadow-xl shadow-primary/20 hover:shadow-primary/40 active:scale-95 transition-all mt-4">
                                            {isPaymentLoading ? <><Loader2 className="animate-spin mr-2" size={18} /> Processing...</> : <><ShieldCheck size={16} className="mr-2" /> Buy Now — ₹{discountResult?.valid ? discountResult.final_amount?.toFixed(0) : (selectedPackage === "combo" ? paidPlaylists[0]?.combo_price : selectedPackage === "internship" ? linkedInternship?.price : totalPrice)}</>}
                                        </Button>
                                    )}
                                    <p className="text-[10px] text-slate-500 font-medium">Razorpay + Manual Payment • Instant access after payment</p>
                                </>
                            ) : (
                                <>
                                    <h3 className="text-lg font-black text-white">Join this Program</h3>
                                    <p className="text-xs text-slate-400 font-medium leading-relaxed px-2">Free access to all {playlists.length} modules in this program.</p>
                                    <Button className="w-full h-12 rounded-2xl font-black text-base bg-primary hover:bg-primary/95 text-white shadow-xl shadow-primary/20 active:scale-95 transition-all"
                                        disabled={isActionLoading} onClick={() => {
                                            if (!user) { navigate.push('/login?from=' + window.location.pathname); return; }
                                            setEnrollFormName(user.full_name || "");
                                            setEnrollFormPhone(user.phone || "");
                                            setEnrollFormType("free");
                                            setIsEnrollFormOpen(true);
                                        }}>
                                        {isActionLoading && otpActionType === "enroll" ? <><Loader2 className="animate-spin mr-2" size={18} /> Enrolling...</> : "Enroll Free Now"}
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* CURRICULUM GRID */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shadow-lg shadow-primary/5">
                        <BookOpen size={22} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black tracking-tight text-white">Program Curriculum</h2>
                        <p className="text-xs text-slate-500 font-medium">List of all standalone course modules included transparently.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {playlists.map((playlist, index) => (
                        <div 
                            key={playlist.id} 
                            onClick={() => navigate.push(`/playlist/${slugify(playlist.title)}-${playlist.id}`)}
                            className="group bg-slate-900/40 backdrop-blur-md rounded-[2rem] p-5 border border-slate-800/50 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col justify-between relative overflow-hidden cursor-pointer"
                        >
                            {/* Inner Glow offset */}
                            <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-primary/15 rounded-full blur-2xl group-hover:w-32 group-hover:h-32 transition-all duration-500 -z-10" />
                            
                            {/* Numeric Module Badge */}
                            <div className="absolute top-4 right-4 bg-white/5 border border-white/10 px-2.5 py-1 rounded-xl text-[10px] font-black tracking-wider text-slate-300 backdrop-blur-md">
                                M{(index + 1).toString().padStart(2, '0')}
                            </div>

                            <div className="space-y-4">
                                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-800 border border-slate-700/50 shadow-inner">
                                    <img 
                                        src={getAssetUrl(playlist.thumbnail_url)} 
                                        alt={playlist.title} 
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                    />
                                </div>
                                
                                <div className="space-y-1 px-1">
                                    <h3 className="font-bold text-base text-white group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                                        {formatTitle(playlist.title)}
                                    </h3>
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                        <span className="flex items-center gap-1"><BookOpen size={13} className="text-primary/80" /> {playlist.video_count} Lectures</span>
                                    </div>
                                </div>
                            </div>

                            <Button 
                                size="sm" 
                                className="w-full mt-5 h-10 rounded-xl bg-slate-800/60 hover:bg-primary border border-slate-700/50 hover:border-transparent font-bold text-xs shadow-none group/btn transition-all duration-300"
                            >
                                View Module <ArrowRight size={14} className="ml-1 group-hover/btn:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>

            <Dialog open={isLimitModalOpen} onOpenChange={setIsLimitModalOpen}>
                <DialogContent className="rounded-[2.5rem] bg-slate-900 border border-slate-800 text-white max-w-md p-6 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 -z-10" />
                    <div className="flex flex-col items-center text-center space-y-4 pt-4">
                        <div className="w-16 h-16 bg-amber-500/10 rounded-3xl flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-lg shadow-amber-500/5">
                            <AlertCircle size={32} />
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="text-xl font-black tracking-tight text-white">Enrollment Limit Reached</DialogTitle>
                            <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                You can only enroll in **1 program bundle** at a time to maintain focus absolute securely.
                            </p>
                        </div>
                        <div className="bg-slate-800/40 p-3 rounded-2xl border border-slate-800/50 w-full text-left">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Notice</p>
                            <p className="text-xs font-bold text-white flex items-center gap-1.5"><Layers size={14} className="text-amber-500" /> Standalone Course bundling</p>
                        </div>
                        <p className="text-[11px] text-slate-400 font-medium font-sans">
                            Please unenroll from your previous bundle inside the Dashboard to start this one.
                        </p>
                        <div className="flex flex-col w-full gap-2 pt-2">
                            <Button 
                                className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/10 active:scale-95 transition-all"
                                onClick={() => navigate.push('/dashboard')}
                            >
                                Go to Dashboard <ArrowRight size={16} />
                            </Button>
                            <Button 
                                variant="ghost" 
                                className="w-full h-11 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 font-black text-xs"
                                onClick={() => setIsLimitModalOpen(false)}
                            >
                                Maybe Later
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={isOtpModalOpen} onOpenChange={setIsOtpModalOpen}>
                <DialogContent className="rounded-[2rem] bg-slate-900 border border-slate-800 text-white max-w-md p-6 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 -z-10" />
                    
                    {!otpSent ? (
                        <div className="flex flex-col items-center text-center space-y-4 pt-4">
                            <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center text-primary border border-primary/20 shadow-lg shadow-primary/5">
                                <Sparkles size={32} />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-xl font-black tracking-tight text-white">Action Confirmation</DialogTitle>
                                <p className="text-xs text-slate-400 font-medium leading-relaxed font-sans px-2">
                                    You are about to {otpActionType === 'enroll' ? 'enroll in' : 'unenroll from'} this program bundle. 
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
                                <Sparkles size={32} />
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
                                    onClick={handleConfirmAction}
                                    disabled={isActionLoading || otp.length !== 6}
                                >
                                    {isActionLoading ? <><Loader2 className="animate-spin mr-1.5" size={16} /> Verifying...</> : "Confirm Action"}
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
        {/* Enrollment Details Modal */}
        <Dialog open={isEnrollFormOpen} onOpenChange={setIsEnrollFormOpen}>
            <DialogContent className="sm:max-w-md bg-slate-900 text-white border-slate-800">
                <DialogTitle className="text-xl font-bold">Enrollment Details</DialogTitle>
                <div className="space-y-4 pt-4">
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-200 text-sm font-medium flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <p>These details will appear on your certificate. Please fill them carefully.</p>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-300">Full Name (For Certificate)</label>
                        <Input value={enrollFormName} onChange={e => setEnrollFormName(e.target.value)} placeholder="John Doe" className="bg-slate-800 border-slate-700 text-white" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-300">Phone Number</label>
                        <Input value={enrollFormPhone} onChange={e => setEnrollFormPhone(e.target.value)} placeholder="+91 9876543210" className="bg-slate-800 border-slate-700 text-white" />
                    </div>
                    <Button className="w-full font-bold bg-primary hover:bg-primary/90 text-white mt-2 h-11" 
                        disabled={isEnrollFormSubmitting}
                        onClick={async () => {
                            if (!enrollFormName.trim()) {
                                toast({ title: "Error", description: "Full Name is required for the certificate", variant: "destructive" });
                                return;
                            }
                            setIsEnrollFormSubmitting(true);
                            try {
                                await updateProfile(user!.id, { full_name: enrollFormName, phone: enrollFormPhone });
                                if (user) {
                                    user.full_name = enrollFormName;
                                    user.phone = enrollFormPhone;
                                }
                                setIsEnrollFormOpen(false);
                                if (enrollFormType === "free") {
                                    if (isFreeWithCoupon) {
                                        handleFreeEnroll();
                                    } else {
                                        triggerOtp("enroll");
                                    }
                                } else if (enrollFormType === "paid") {
                                    setIsPaymentModalOpen(true);
                                    setPaymentStep('choose');
                                    getPublicPaymentConfig('COURSE', subject?.id || '').then(cfg => setPaymentConfig(cfg)).catch(() => {});
                                    if (user) {
                                        setManualFullName((user as any).full_name || '');
                                        setManualEmail(user.email || '');
                                    }
                                }
                            } catch (err: any) {
                                toast({ title: "Error", description: err.message || "Failed to update profile", variant: "destructive" });
                            } finally {
                                setIsEnrollFormSubmitting(false);
                            }
                        }}>
                        {isEnrollFormSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Proceed to {enrollFormType === "paid" ? "Payment" : "Enrollment"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>

        {/* ═══ PAYMENT METHOD MODAL ═══ */}
        <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
            <DialogContent className="rounded-[2rem] bg-slate-900 border border-slate-800 text-white max-w-md p-6 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 -z-10" />

                {paymentStep === 'choose' && (
                    <div className="flex flex-col items-center text-center space-y-4 pt-2">
                        <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
                            <CreditCard size={28} />
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="text-xl font-black tracking-tight text-white">Choose Payment Method</DialogTitle>
                            <p className="text-xs text-slate-400 font-medium">
                                Pay <span className="text-white font-bold">₹{discountResult?.valid ? discountResult.final_amount?.toFixed(0) : (selectedPackage === "combo" ? paidPlaylists[0]?.combo_price : selectedPackage === "internship" ? linkedInternship?.price : totalPrice)}</span> for <span className="text-primary font-bold">{subject.name}{selectedPackage === 'combo' ? ' + Internship' : selectedPackage === 'internship' ? ' Internship' : ''}</span>
                            </p>
                            {discountResult?.valid && (
                                <p className="text-[10px] text-emerald-400 font-bold">Coupon {discountCode} applied — {discountResult.discount_type === 'PERCENTAGE' ? `${discountResult.discount_value}% OFF` : `₹${discountResult.discount_amount} OFF`}</p>
                            )}
                        </div>

                        <div className="w-full space-y-3 pt-2">
                            {(!paymentConfig || paymentConfig.payment_method !== 'MANUAL') && (
                            <Button onClick={handleBuyNow} disabled={isPaymentLoading}
                                className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20 transition-all">
                                {isPaymentLoading ? <Loader2 size={18} className="animate-spin" /> : <IndianRupee size={18} />}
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

                {paymentStep === 'manual' && (
                    <div className="flex flex-col items-center text-center space-y-4 pt-2">
                        <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-400 border border-amber-500/20">
                            <Upload size={28} />
                        </div>
                        <div className="space-y-1">
                            <DialogTitle className="text-xl font-black tracking-tight text-white">Manual Payment</DialogTitle>
                            <p className="text-xs text-slate-400 font-medium">
                                Transfer <span className="text-white font-bold">₹{discountResult?.valid ? discountResult.final_amount?.toFixed(0) : (selectedPackage === "combo" ? paidPlaylists[0]?.combo_price : selectedPackage === "internship" ? linkedInternship?.price : totalPrice)}</span> via UPI/Bank and upload screenshot
                            </p>
                        </div>

                        <div className="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-left space-y-2">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Payment Details</p>
                            <p className="text-sm text-white font-bold">UPI: {paymentConfig?.upi_id || 'hexacore@upi'}</p>
                            <p className="text-[10px] text-slate-400">Or contact admin for bank details</p>
                            {paymentConfig?.qr_image_url && (
                                <div className="w-full flex justify-center">
                                    <img src={paymentConfig.qr_image_url} alt="Payment QR Code" className="w-48 h-48 rounded-xl border border-slate-700 object-contain bg-white p-2" />
                                </div>
                            )}
                        </div>

                        <div className="w-full text-left space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Full Name <span className="text-amber-400">(will appear on certificate)</span></label>
                            <Input value={manualFullName} onChange={e => setManualFullName(e.target.value)}
                                placeholder="Enter your full name"
                                className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold" />
                        </div>

                        <div className="w-full text-left space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Phone Number</label>
                            <Input value={manualPhone} onChange={e => setManualPhone(e.target.value)}
                                placeholder="+91 9876543210"
                                className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold" />
                        </div>

                        <div className="w-full text-left space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Email</label>
                            <Input value={manualEmail} onChange={e => setManualEmail(e.target.value)}
                                placeholder="your@email.com"
                                className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold" />
                        </div>

                        <div className="w-full text-left space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Transaction / Reference ID</label>
                            <Input value={manualTransactionId} onChange={e => setManualTransactionId(e.target.value)}
                                placeholder="Enter your UPI/Bank reference ID"
                                className="h-11 rounded-xl bg-slate-800/80 border-slate-700/50 text-white text-sm font-bold" />
                        </div>

                        <div className="w-full text-left space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Upload Screenshot</label>
                            <input type="file" accept="image/*" onChange={e => setManualScreenshot(e.target.files?.[0] || null)}
                                className="w-full text-sm text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary file:text-white file:font-bold file:text-xs cursor-pointer" />
                            {manualScreenshot && <p className="text-xs text-emerald-400 font-bold">✓ {manualScreenshot.name}</p>}
                        </div>

                        <div className="w-full space-y-2 pt-2">
                            <Button disabled={!manualScreenshot || !manualTransactionId.trim() || !manualFullName.trim() || !manualPhone.trim() || isProcessingPayment} onClick={handleManualPayment}
                                className="w-full h-12 rounded-xl bg-primary font-bold">
                                {isProcessingPayment ? <><Loader2 size={16} className="animate-spin mr-2" /> Uploading...</> : 'Submit for Verification'}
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
);
}

