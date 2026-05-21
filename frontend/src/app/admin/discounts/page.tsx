"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Tag, Plus, Trash2, Edit3, ToggleLeft, ToggleRight,
    Loader2, Percent, IndianRupee, Calendar, Hash,
    Copy, Check, Search, AlertCircle, Sparkles, ShieldCheck
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import {
    getDiscountCodes, createDiscountCode, updateDiscountCode,
    deleteDiscountCode, toggleDiscountCode, type DiscountCode
} from '@/services/api';

export default function AdminDiscountsPage() {
    const [codes, setCodes] = useState<DiscountCode[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCode, setEditingCode] = useState<DiscountCode | null>(null);
    const [search, setSearch] = useState('');
    const [copiedId, setCopiedId] = useState('');

    // Form state
    const [form, setForm] = useState({
        code: '', discount_type: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
        discount_value: '', max_uses: '0', min_purchase_amount: '0',
        valid_from: '', valid_until: '', description: '',
        applicable_course_id: '', is_active: true,
    });

    useEffect(() => { loadCodes(); }, []);

    const loadCodes = async () => {
        setIsLoading(true);
        try { setCodes(await getDiscountCodes()); }
        catch (e) { toast.error('Failed to load discount codes'); }
        finally { setIsLoading(false); }
    };

    const resetForm = () => {
        setForm({ code: '', discount_type: 'PERCENTAGE', discount_value: '', max_uses: '0',
            min_purchase_amount: '0', valid_from: '', valid_until: '', description: '',
            applicable_course_id: '', is_active: true });
        setEditingCode(null);
    };

    const openCreate = () => { resetForm(); setShowForm(true); };

    const openEdit = (c: DiscountCode) => {
        setEditingCode(c);
        setForm({
            code: c.code, discount_type: c.discount_type,
            discount_value: c.discount_value.toString(),
            max_uses: c.max_uses.toString(),
            min_purchase_amount: c.min_purchase_amount.toString(),
            valid_from: c.valid_from?.slice(0, 16) || '',
            valid_until: c.valid_until?.slice(0, 16) || '',
            description: c.description || '',
            applicable_course_id: c.applicable_course_id || '',
            is_active: c.is_active,
        });
        setShowForm(true);
    };

    const handleSubmit = async () => {
        if (!form.code || !form.discount_value) {
            toast.error('Code and discount value are required'); return;
        }
        try {
            const payload: any = {
                code: form.code, discount_type: form.discount_type,
                discount_value: parseFloat(form.discount_value),
                max_uses: parseInt(form.max_uses) || 0,
                min_purchase_amount: parseFloat(form.min_purchase_amount) || 0,
                description: form.description || null,
                applicable_course_id: form.applicable_course_id || null,
                is_active: form.is_active,
            };
            if (form.valid_from) payload.valid_from = form.valid_from + ':00';
            if (form.valid_until) payload.valid_until = form.valid_until + ':00';

            if (editingCode) {
                await updateDiscountCode(editingCode.id, payload);
                toast.success('Code updated!');
            } else {
                await createDiscountCode(payload);
                toast.success('Code created!');
            }
            setShowForm(false); resetForm(); loadCodes();
        } catch (e: any) {
            toast.error(e?.message || 'Failed to save code');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this discount code?')) return;
        try { await deleteDiscountCode(id); toast.success('Deleted!'); loadCodes(); }
        catch { toast.error('Failed to delete'); }
    };

    const handleToggle = async (id: string) => {
        try { await toggleDiscountCode(id); loadCodes(); }
        catch { toast.error('Failed to toggle'); }
    };

    const handleCopy = (code: string, id: string) => {
        navigator.clipboard.writeText(code);
        setCopiedId(id); toast.success(`Copied: ${code}`);
        setTimeout(() => setCopiedId(''), 2000);
    };

    const filtered = codes.filter(c =>
        c.code.toLowerCase().includes(search.toLowerCase()) ||
        (c.description || '').toLowerCase().includes(search.toLowerCase())
    );

    const activeCount = codes.filter(c => c.is_active).length;
    const totalUses = codes.reduce((s, c) => s + c.current_uses, 0);

    return (
        <AdminLayout title="Discount Codes" subtitle="Create and manage promotional discount codes for your courses.">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { label: 'Total Codes', value: codes.length, icon: Tag, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
                    { label: 'Active', value: activeCount, icon: ToggleRight, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                    { label: 'Inactive', value: codes.length - activeCount, icon: ToggleLeft, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
                    { label: 'Total Uses', value: totalUses, icon: Hash, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
                ].map(s => (
                    <Card key={s.label} className={`border rounded-2xl ${s.bg}`}>
                        <CardContent className="p-4 flex items-center gap-3">
                            <s.icon className={`w-5 h-5 ${s.color}`} />
                            <div>
                                <p className={`text-xl font-extrabold ${s.color}`}>{isLoading ? '—' : s.value}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{s.label}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Actions bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Search codes..." value={search} onChange={e => setSearch(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-slate-900 border-slate-800" />
                </div>
                <Button onClick={openCreate} className="rounded-xl font-bold gap-2 h-11 px-5 bg-gradient-to-r from-primary to-blue-600 shadow-lg shadow-primary/20">
                    <Plus size={16} /> Create Code
                </Button>
            </div>

            {/* Code List */}
            {isLoading ? (
                <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : filtered.length === 0 ? (
                <Card className="border border-slate-800 rounded-2xl">
                    <CardContent className="p-12 text-center space-y-3">
                        <Tag className="w-10 h-10 mx-auto text-slate-600" />
                        <h3 className="text-lg font-bold text-white">{search ? 'No matching codes' : 'No Discount Codes Yet'}</h3>
                        <p className="text-sm text-slate-400">Create your first promo code to offer discounts on courses.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {filtered.map((c, i) => (
                        <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                            <Card className={`border rounded-2xl transition-all hover:border-slate-700 ${c.is_active ? 'border-slate-800' : 'border-red-500/15 opacity-60'}`}>
                                <CardContent className="p-4 sm:p-5">
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                        {/* Code badge */}
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${c.discount_type === 'PERCENTAGE' ? 'bg-primary/10 text-primary' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                                {c.discount_type === 'PERCENTAGE' ? <Percent size={20} /> : <IndianRupee size={20} />}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-black text-white tracking-wider text-sm">{c.code}</span>
                                                    <button onClick={() => handleCopy(c.code, c.id)} className="text-slate-500 hover:text-primary transition-colors">
                                                        {copiedId === c.id ? <Check size={13} /> : <Copy size={13} />}
                                                    </button>
                                                    <Badge className={`text-[9px] font-bold border-0 ${c.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                                        {c.is_active ? 'ACTIVE' : 'INACTIVE'}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-slate-500 truncate mt-0.5">{c.description || 'No description'}</p>
                                            </div>
                                        </div>

                                        {/* Discount info */}
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 sm:ml-auto">
                                            <span className="font-bold text-white">
                                                {c.discount_type === 'PERCENTAGE' ? `${c.discount_value}% OFF` : `₹${c.discount_value} OFF`}
                                            </span>
                                            <span>Uses: {c.current_uses}/{c.max_uses === 0 ? '∞' : c.max_uses}</span>
                                            {c.valid_until && (
                                                <span className="flex items-center gap-1"><Calendar size={10} /> {new Date(c.valid_until).toLocaleDateString()}</span>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Button variant="ghost" size="icon" onClick={() => handleToggle(c.id)}
                                                className="w-9 h-9 rounded-lg text-slate-400 hover:text-amber-400">
                                                {c.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(c)}
                                                className="w-9 h-9 rounded-lg text-slate-400 hover:text-primary">
                                                <Edit3 size={16} />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)}
                                                className="w-9 h-9 rounded-lg text-slate-400 hover:text-red-500">
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Create/Edit Dialog */}
            <Dialog open={showForm} onOpenChange={() => { setShowForm(false); resetForm(); }}>
                <DialogContent className="sm:max-w-lg rounded-2xl border-slate-800 bg-slate-900 p-6 max-h-[90vh] overflow-y-auto">
                    <DialogTitle className="text-xl font-black text-white flex items-center gap-2">
                        <Sparkles size={18} className="text-primary" />
                        {editingCode ? 'Edit Discount Code' : 'Create Discount Code'}
                    </DialogTitle>

                    <div className="space-y-4 mt-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold text-slate-400">Code *</Label>
                                <Input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                                    placeholder="SUMMER20" className="h-11 rounded-xl bg-slate-950 border-slate-800 font-bold tracking-wider" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold text-slate-400">Type</Label>
                                <div className="flex gap-2">
                                    {(['PERCENTAGE', 'FIXED'] as const).map(t => (
                                        <button key={t} onClick={() => setForm({ ...form, discount_type: t })}
                                            className={`flex-1 h-11 rounded-xl text-xs font-bold border transition-all ${form.discount_type === t
                                                ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}`}>
                                            {t === 'PERCENTAGE' ? '% Percent' : '₹ Fixed'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold text-slate-400">
                                    Discount Value * {form.discount_type === 'PERCENTAGE' ? '(%)' : '(₹)'}
                                </Label>
                                <Input type="number" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })}
                                    placeholder={form.discount_type === 'PERCENTAGE' ? '20' : '100'} className="h-11 rounded-xl bg-slate-950 border-slate-800" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold text-slate-400">Max Uses (0 = unlimited)</Label>
                                <Input type="number" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })}
                                    className="h-11 rounded-xl bg-slate-950 border-slate-800" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-400">Min Purchase Amount (₹)</Label>
                            <Input type="number" value={form.min_purchase_amount} onChange={e => setForm({ ...form, min_purchase_amount: e.target.value })}
                                placeholder="0" className="h-11 rounded-xl bg-slate-950 border-slate-800" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold text-slate-400">Valid From</Label>
                                <Input type="datetime-local" value={form.valid_from} onChange={e => setForm({ ...form, valid_from: e.target.value })}
                                    className="h-11 rounded-xl bg-slate-950 border-slate-800 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold text-slate-400">Valid Until</Label>
                                <Input type="datetime-local" value={form.valid_until} onChange={e => setForm({ ...form, valid_until: e.target.value })}
                                    className="h-11 rounded-xl bg-slate-950 border-slate-800 text-sm" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-400">Description (optional)</Label>
                            <Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                                placeholder="Summer sale 2026 — 20% off all courses" className="h-11 rounded-xl bg-slate-950 border-slate-800" />
                        </div>

                        <Button onClick={handleSubmit} className="w-full h-12 rounded-xl font-bold bg-gradient-to-r from-primary to-blue-600 shadow-lg shadow-primary/20 text-base">
                            {editingCode ? 'Update Code' : 'Create Code'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
