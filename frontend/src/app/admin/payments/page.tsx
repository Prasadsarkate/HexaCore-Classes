"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    CreditCard, Search, Filter, IndianRupee, CheckCircle2, 
    XCircle, Clock, FileText, Download, User, ArrowUpRight,
    RefreshCw, Check, X, Image, ExternalLink, Settings, QrCode, Upload, Loader2, Save
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getAllPayments, verifyManualPayment, PaymentRecord, getOpsPaymentConfigs, saveOpsPaymentConfig, uploadPaymentQrCode } from '@/services/api';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'VERIFIED' | 'PENDING' | 'REJECTED'>('ALL');
    const [isVerifying, setIsVerifying] = useState<string | null>(null);

    // Payment Config State
    const [activeTab, setActiveTab] = useState<'transactions' | 'settings'>('transactions');
    const [paymentConfigs, setPaymentConfigs] = useState<any[]>([]);
    const [configLoading, setConfigLoading] = useState(false);
    const [editingConfig, setEditingConfig] = useState<any>(null);
    const [newConfig, setNewConfig] = useState({
        entity_type: 'COURSE', entity_id: '', entity_name: '',
        upi_id: '', qr_image_url: '', bank_details: '', payment_instructions: '',
        payment_method: 'BOTH', amount: 0, is_active: true
    });
    const [isUploadingQr, setIsUploadingQr] = useState(false);
    const [isSavingConfig, setIsSavingConfig] = useState(false);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const data = await getAllPayments();
            // Sort by created_at descending
            setPayments(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        } catch (error) {
            toast.error("Failed to load payments");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
        fetchConfigs();
    }, []);

    const fetchConfigs = async () => {
        try {
            setConfigLoading(true);
            const data = await getOpsPaymentConfigs();
            setPaymentConfigs(data);
        } catch (error) {
            console.error('Failed to load configs', error);
        } finally {
            setConfigLoading(false);
        }
    };

    const handleSaveConfig = async (config: any) => {
        try {
            setIsSavingConfig(true);
            await saveOpsPaymentConfig(config);
            toast.success('Payment config saved!');
            fetchConfigs();
            setEditingConfig(null);
            setNewConfig({ entity_type: 'COURSE', entity_id: '', entity_name: '', upi_id: '', qr_image_url: '', bank_details: '', payment_instructions: '', payment_method: 'BOTH', amount: 0, is_active: true });
        } catch (error: any) {
            toast.error(error.message || 'Failed to save config');
        } finally {
            setIsSavingConfig(false);
        }
    };

    const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'new' | 'edit') => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setIsUploadingQr(true);
            const result = await uploadPaymentQrCode(file);
            if (target === 'new') {
                setNewConfig(prev => ({ ...prev, qr_image_url: result.url }));
            } else if (editingConfig) {
                setEditingConfig((prev: any) => ({ ...prev, qr_image_url: result.url }));
            }
            toast.success('QR code uploaded!');
        } catch (err) {
            toast.error('Failed to upload QR code');
        } finally {
            setIsUploadingQr(false);
        }
    };

    const handleVerify = async (paymentId: string, approved: boolean) => {
        if (!confirm(`Are you sure you want to ${approved ? 'verify' : 'reject'} this payment?`)) return;
        
        try {
            setIsVerifying(paymentId);
            const updatedPayment = await verifyManualPayment(paymentId, approved, approved ? undefined : 'Manually rejected by admin');
            
            // Update state
            setPayments(prev => prev.map(p => p.id === paymentId ? updatedPayment : p));
            toast.success(`Payment ${approved ? 'verified' : 'rejected'} successfully`);
        } catch (error: any) {
            toast.error(error.message || "Failed to verify payment");
        } finally {
            setIsVerifying(null);
        }
    };

    // Calculate stats
    const totalRevenue = payments
        .filter(p => p.status === 'VERIFIED')
        .reduce((sum, p) => sum + (p.amount || 0), 0);
    const successfulTransactions = payments.filter(p => p.status === 'VERIFIED').length;
    const pendingTransactions = payments.filter(p => p.status === 'PENDING').length;
    
    // Filter payments
    const filteredPayments = payments.filter(payment => {
        const matchesSearch = 
            payment.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            payment.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            payment.transaction_id?.toLowerCase().includes(searchQuery.toLowerCase());
            
        const matchesStatus = filterStatus === 'ALL' || payment.status === filterStatus;
        
        return matchesSearch && matchesStatus;
    });

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'VERIFIED':
                return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20"><CheckCircle2 size={12} className="mr-1" /> Verified</Badge>;
            case 'PENDING':
                return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20"><Clock size={12} className="mr-1" /> Pending</Badge>;
            case 'REJECTED':
                return <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20"><XCircle size={12} className="mr-1" /> Rejected</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                        <CreditCard className="text-primary" /> Payments & Revenue
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">Track student payments, enrollments, and platform revenue.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="border-slate-800 text-slate-300 hover:bg-slate-800" onClick={fetchPayments}>
                        <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
                    </Button>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20">
                        <Download size={16} className="mr-2" /> Export CSV
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <IndianRupee size={48} className="text-emerald-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-400 mb-1">Total Revenue</p>
                    <h3 className="text-3xl font-black text-white flex items-center">
                        <IndianRupee size={24} className="mr-1 text-emerald-400" />
                        {totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </h3>
                    <p className="text-xs text-emerald-400 mt-2 flex items-center"><ArrowUpRight size={12} className="mr-1" /> Lifetime earnings</p>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <CreditCard size={48} className="text-blue-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-400 mb-1">Total Transactions</p>
                    <h3 className="text-3xl font-black text-white">{payments.length}</h3>
                    <p className="text-xs text-slate-500 mt-2">All processed attempts</p>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <CheckCircle2 size={48} className="text-emerald-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-400 mb-1">Successful</p>
                    <h3 className="text-3xl font-black text-emerald-400">{successfulTransactions}</h3>
                    <p className="text-xs text-slate-500 mt-2">Verified payments</p>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Clock size={48} className="text-amber-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-400 mb-1">Pending / Review</p>
                    <h3 className="text-3xl font-black text-amber-400">{pendingTransactions}</h3>
                    <p className="text-xs text-slate-500 mt-2">Requires manual verification</p>
                </div>
            </div>


            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-4 bg-slate-900/30 p-4 rounded-2xl border border-slate-800/50">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <Input 
                        placeholder="Search by email, name or transaction ID..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-slate-950 border-slate-800 h-11 rounded-xl"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
                    {['ALL', 'VERIFIED', 'PENDING', 'REJECTED'].map(status => (
                        <Button 
                            key={status}
                            variant={filterStatus === status ? "default" : "outline"}
                            size="sm"
                            className={`h-11 rounded-xl px-5 ${filterStatus === status ? 'bg-primary text-white font-bold' : 'border-slate-800 text-slate-400 hover:text-white'}`}
                            onClick={() => setFilterStatus(status as any)}
                        >
                            {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Payments Table */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-950/50 border-b border-slate-800">
                            <tr>
                                <th className="px-6 py-4 font-bold tracking-wider">Date</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Student</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Item Details</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Amount</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Method & ID</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Status</th>
                                <th className="px-6 py-4 font-bold tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                                        <RefreshCw size={24} className="animate-spin mx-auto mb-3 text-primary" />
                                        Loading payment data...
                                    </td>
                                </tr>
                            ) : filteredPayments.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                                        <FileText size={24} className="mx-auto mb-3 opacity-20" />
                                        No payments found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                filteredPayments.map((payment) => (
                                    <motion.tr 
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={payment.id} 
                                        className="hover:bg-slate-800/20 transition-colors"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-slate-300">
                                            {format(new Date(payment.created_at), 'MMM dd, yyyy')}
                                            <div className="text-[10px] text-slate-500 mt-0.5">{format(new Date(payment.created_at), 'hh:mm a')}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                                                    <User size={14} className="text-blue-400" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-white">{payment.user_name || 'Unknown User'}</p>
                                                    <p className="text-xs text-slate-500">{payment.user_email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <Badge variant="outline" className="w-fit text-[10px] uppercase bg-slate-900 border-slate-700">
                                                    {payment.entity_type}
                                                </Badge>
                                                <span className="text-xs text-slate-400 mt-1.5 font-mono truncate max-w-[120px]" title={payment.entity_id}>
                                                    {payment.entity_id.substring(0, 8)}...
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-bold text-emerald-400 flex items-center">
                                                <IndianRupee size={12} className="mr-0.5" />
                                                {payment.amount?.toLocaleString('en-IN') || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-semibold text-slate-300">{payment.payment_method || 'RAZORPAY'}</span>
                                                {payment.transaction_id && (
                                                    <span className="text-[10px] text-slate-500 font-mono mt-0.5" title={payment.transaction_id}>{payment.transaction_id}</span>
                                                )}
                                                {payment.screenshot_url && (
                                                    <a href={payment.screenshot_url.startsWith('drive://') 
                                                        ? `https://drive.google.com/file/d/${payment.screenshot_url.replace('drive://', '')}/view` 
                                                        : payment.screenshot_url} 
                                                        target="_blank" rel="noopener noreferrer"
                                                        className="text-[10px] text-primary hover:text-primary/80 font-bold mt-1 flex items-center gap-1">
                                                        <Image size={10} /> View Screenshot <ExternalLink size={8} />
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(payment.status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            {payment.status === 'PENDING' && (
                                                <div className="flex justify-end gap-2">
                                                    <Button 
                                                        size="sm" 
                                                        variant="outline" 
                                                        className="h-8 w-8 p-0 rounded-lg border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                                                        onClick={() => handleVerify(payment.id, true)}
                                                        disabled={isVerifying === payment.id}
                                                        title="Verify Payment"
                                                    >
                                                        {isVerifying === payment.id ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                                                    </Button>
                                                    <Button 
                                                        size="sm" 
                                                        variant="outline" 
                                                        className="h-8 w-8 p-0 rounded-lg border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                                                        onClick={() => handleVerify(payment.id, false)}
                                                        disabled={isVerifying === payment.id}
                                                        title="Reject Payment"
                                                    >
                                                        <X size={14} />
                                                    </Button>
                                                </div>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

