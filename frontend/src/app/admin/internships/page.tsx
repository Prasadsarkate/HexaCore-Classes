"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    Briefcase, Plus, Pencil, Trash2, CalendarDays, Users, CheckCircle2, 
    XCircle, Check, X, ShieldCheck, FileText, Loader2, IndianRupee, QrCode
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
    getAllInternships, createInternship, updateInternship, deleteInternship, Internship,
    saveOpsPaymentConfig, uploadPaymentQrCode, getPublicPaymentConfig
} from '@/services/api';
import { toast } from 'sonner';

export default function AdminInternshipsPage() {
    const [internships, setInternships] = useState<Internship[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingInternship, setEditingInternship] = useState<Internship | null>(null);
    const [saving, setSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState<Partial<Internship>>({
        title: '',
        description: '',
        duration_weeks: 4,
        max_participants: 50,
        status: 'OPEN',
        certificate_enabled: true,
        offer_letter_enabled: true,
        is_active: true,
        skills: '',
        requirements: '',
        price: 0
    });

    // Payment Config State
    const [paymentConfigData, setPaymentConfigData] = useState({
        upi_id: '', qr_image_url: '', payment_method: 'BOTH', bank_details: '', payment_instructions: ''
    });
    const [isUploadingQr, setIsUploadingQr] = useState(false);

    const fetchInternships = async () => {
        try {
            setLoading(true);
            const data = await getAllInternships();
            setInternships(data || []);
        } catch (error) {
            toast.error("Failed to fetch internships");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInternships();
    }, []);

    const handleOpenDialog = (internship?: Internship) => {
        if (internship) {
            setEditingInternship(internship);
            setFormData({ ...internship });
            // Fetch existing payment config
            if ((internship.price ?? 0) > 0) {
                getPublicPaymentConfig('INTERNSHIP', internship.id).then(cfg => {
                    if (cfg?.found) {
                        setPaymentConfigData({
                            upi_id: cfg.upi_id || '', qr_image_url: cfg.qr_image_url || '',
                            payment_method: cfg.payment_method || 'BOTH',
                            bank_details: cfg.bank_details || '', payment_instructions: cfg.payment_instructions || ''
                        });
                    }
                }).catch(() => {});
            }
        } else {
            setEditingInternship(null);
            setFormData({
                title: '',
                description: '',
                duration_weeks: 4,
                max_participants: 50,
                status: 'OPEN',
                certificate_enabled: true,
                offer_letter_enabled: true,
                is_active: true,
                skills: '',
                requirements: '',
                price: 0
            });
            setPaymentConfigData({ upi_id: '', qr_image_url: '', payment_method: 'BOTH', bank_details: '', payment_instructions: '' });
        }
        setIsDialogOpen(true);
    };

    const handleSave = async () => {
        if (!formData.title || !formData.description) {
            return toast.error("Title and description are required.");
        }

        try {
            setSaving(true);
            if (editingInternship) {
                const updated = await updateInternship(editingInternship.id, formData);
                setInternships(prev => prev.map(i => i.id === updated.id ? updated : i));
                // Save payment config
                if ((formData.price ?? 0) > 0) {
                    try {
                        await saveOpsPaymentConfig({
                            entity_type: 'INTERNSHIP', entity_id: editingInternship.id,
                            entity_name: formData.title, upi_id: paymentConfigData.upi_id,
                            qr_image_url: paymentConfigData.qr_image_url, payment_method: paymentConfigData.payment_method,
                            bank_details: paymentConfigData.bank_details, payment_instructions: paymentConfigData.payment_instructions,
                            amount: formData.price, is_active: true,
                        });
                    } catch (e) { console.error('Payment config save failed', e); }
                }
                toast.success("Internship updated!");
            } else {
                const created = await createInternship(formData);
                setInternships(prev => [...prev, created]);
                // Save payment config for new internship
                if ((formData.price ?? 0) > 0 && created?.id) {
                    try {
                        await saveOpsPaymentConfig({
                            entity_type: 'INTERNSHIP', entity_id: created.id,
                            entity_name: formData.title, upi_id: paymentConfigData.upi_id,
                            qr_image_url: paymentConfigData.qr_image_url, payment_method: paymentConfigData.payment_method,
                            bank_details: paymentConfigData.bank_details, payment_instructions: paymentConfigData.payment_instructions,
                            amount: formData.price, is_active: true,
                        });
                    } catch (e) { console.error('Payment config save failed', e); }
                }
                toast.success("Internship created!");
            }
            setIsDialogOpen(false);
        } catch (error: any) {
            toast.error(error.message || "Failed to save internship");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this internship? This action cannot be undone.")) return;
        try {
            await deleteInternship(id);
            setInternships(prev => prev.filter(i => i.id !== id));
            toast.success("Internship deleted");
        } catch (error: any) {
            toast.error(error.message || "Failed to delete internship");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                        <Briefcase className="text-primary" /> Manage Internships
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">Create, edit, and manage internship programs.</p>
                </div>
                <Button 
                    onClick={() => handleOpenDialog()} 
                    className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
                >
                    <Plus size={16} className="mr-2" /> Add New Internship
                </Button>
            </div>

            {/* List */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-950/50 border-b border-slate-800">
                            <tr>
                                <th className="px-6 py-4 font-bold tracking-wider">Program Details</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Duration</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Participants</th>
                                <th className="px-6 py-4 font-bold tracking-wider">Status</th>
                                <th className="px-6 py-4 font-bold tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                        <Loader2 size={24} className="animate-spin mx-auto mb-3 text-primary" />
                                        Loading internships...
                                    </td>
                                </tr>
                            ) : internships.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                        <Briefcase size={24} className="mx-auto mb-3 opacity-20" />
                                        No internships found. Create one to get started!
                                    </td>
                                </tr>
                            ) : (
                                internships.map((internship) => (
                                    <tr key={internship.id} className="hover:bg-slate-800/20 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-white text-base">{internship.title}</span>
                                                <div className="flex items-center gap-2 mt-1">
                                                    {internship.certificate_enabled && <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[9px] px-1.5 py-0">Certificate</Badge>}
                                                    {internship.offer_letter_enabled && <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[9px] px-1.5 py-0">Offer Letter</Badge>}
                                                    {!internship.is_active && <Badge variant="outline" className="bg-rose-500/10 text-rose-400 border-rose-500/20 text-[9px] px-1.5 py-0">Inactive</Badge>}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-300">
                                            <div className="flex items-center gap-1.5">
                                                <CalendarDays size={14} className="text-slate-500" />
                                                {internship.duration_weeks} Weeks
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-300">
                                            <div className="flex items-center gap-1.5">
                                                <Users size={14} className="text-slate-500" />
                                                {internship.current_participants} / {internship.max_participants}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant="outline" className={
                                                internship.status === 'OPEN' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' :
                                                internship.status === 'IN_PROGRESS' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' :
                                                'border-slate-500/30 text-slate-400 bg-slate-500/10'
                                            }>
                                                {internship.status.replace('_', ' ')}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-white" onClick={() => handleOpenDialog(internship)}>
                                                <Pencil size={14} />
                                            </Button>
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10" onClick={() => handleDelete(internship.id)}>
                                                <Trash2 size={14} />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create/Edit Modal */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[600px] bg-slate-950 border-slate-800 text-white max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold flex items-center gap-2">
                            <Briefcase className="text-primary w-5 h-5" />
                            {editingInternship ? 'Edit Internship' : 'Create Internship'}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label>Program Title</Label>
                            <Input 
                                value={formData.title} 
                                onChange={e => setFormData({...formData, title: e.target.value})} 
                                className="bg-slate-900 border-slate-800"
                                placeholder="e.g. Full Stack Web Development"
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea 
                                value={formData.description} 
                                onChange={e => setFormData({...formData, description: e.target.value})} 
                                className="bg-slate-900 border-slate-800 min-h-[100px]"
                                placeholder="Describe the internship program..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Duration (Weeks)</Label>
                                <Input 
                                    type="number"
                                    value={formData.duration_weeks} 
                                    onChange={e => setFormData({...formData, duration_weeks: parseInt(e.target.value) || 0})} 
                                    className="bg-slate-900 border-slate-800"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Price (₹) (0 for free)</Label>
                                <Input 
                                    type="number"
                                    value={formData.price ?? 0} 
                                    onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})} 
                                    className="bg-slate-900 border-slate-800"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Max Participants</Label>
                                <Input 
                                    type="number"
                                    value={formData.max_participants} 
                                    onChange={e => setFormData({...formData, max_participants: parseInt(e.target.value) || 0})} 
                                    className="bg-slate-900 border-slate-800"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <select 
                                    value={formData.status}
                                    onChange={e => setFormData({...formData, status: e.target.value as any})}
                                    className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                                >
                                    <option value="OPEN">Open (Accepting)</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="CLOSED">Closed</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>Skills (Comma separated)</Label>
                                <Input 
                                    value={formData.skills || ''} 
                                    onChange={e => setFormData({...formData, skills: e.target.value})} 
                                    className="bg-slate-900 border-slate-800"
                                    placeholder="React, Node.js, AWS"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 mt-2 bg-slate-900/50 rounded-xl border border-slate-800">
                            <div className="flex items-center space-x-2">
                                <Switch 
                                    checked={formData.is_active} 
                                    onCheckedChange={c => setFormData({...formData, is_active: c})} 
                                />
                                <Label className="text-xs">Active Program</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch 
                                    checked={formData.certificate_enabled} 
                                    onCheckedChange={c => setFormData({...formData, certificate_enabled: c})} 
                                />
                                <Label className="text-xs">Certificate</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch 
                                    checked={formData.offer_letter_enabled} 
                                    onCheckedChange={c => setFormData({...formData, offer_letter_enabled: c})} 
                                />
                                <Label className="text-xs">Offer Letter</Label>
                            </div>
                        </div>

                        {/* Payment Settings (shown when price > 0) */}
                        {(formData.price ?? 0) > 0 && (
                            <div className="space-y-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                                <div className="flex items-center gap-2">
                                    <IndianRupee size={16} className="text-emerald-400" />
                                    <Label className="text-sm font-bold text-white">Payment Settings</Label>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs">Payment Method</Label>
                                    <select value={paymentConfigData.payment_method}
                                        onChange={e => setPaymentConfigData({...paymentConfigData, payment_method: e.target.value})}
                                        className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                        <option value="BOTH">Both (Razorpay + Manual)</option>
                                        <option value="RAZORPAY">Razorpay Only (Auto)</option>
                                        <option value="MANUAL">Manual Only</option>
                                    </select>
                                    <p className="text-[10px] text-slate-500">Only the selected method will show to users.</p>
                                </div>

                                {(paymentConfigData.payment_method === 'MANUAL' || paymentConfigData.payment_method === 'BOTH') && (
                                    <>
                                        <div className="space-y-2">
                                            <Label className="text-xs">UPI ID</Label>
                                            <Input value={paymentConfigData.upi_id}
                                                onChange={e => setPaymentConfigData({...paymentConfigData, upi_id: e.target.value})}
                                                className="bg-slate-900 border-slate-800" placeholder="yourname@upi" />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs">QR Code Image</Label>
                                            <div className="flex items-center gap-3">
                                                {paymentConfigData.qr_image_url && (
                                                    <img src={paymentConfigData.qr_image_url} alt="QR" className="w-14 h-14 rounded-lg border border-slate-700 object-contain bg-white p-0.5" />
                                                )}
                                                <div className="flex-1">
                                                    <input type="file" accept="image/*" onChange={async (e) => {
                                                        const file = e.target.files?.[0];
                                                        if (!file) return;
                                                        setIsUploadingQr(true);
                                                        try {
                                                            const result = await uploadPaymentQrCode(file);
                                                            setPaymentConfigData(prev => ({ ...prev, qr_image_url: result.url }));
                                                            toast.success('QR uploaded!');
                                                        } catch (err) {
                                                            toast.error('Upload failed');
                                                        } finally {
                                                            setIsUploadingQr(false);
                                                        }
                                                    }}
                                                        className="w-full text-sm text-slate-300 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-primary file:text-white file:font-bold file:text-xs cursor-pointer" />
                                                    {isUploadingQr && <p className="text-xs text-primary mt-1"><Loader2 size={12} className="inline animate-spin mr-1" />Uploading...</p>}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs">Bank Details (Optional)</Label>
                                            <Textarea value={paymentConfigData.bank_details}
                                                onChange={e => setPaymentConfigData({...paymentConfigData, bank_details: e.target.value})}
                                                className="bg-slate-900 border-slate-800" rows={2} placeholder="Bank Name, A/C No, IFSC..." />
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="border-slate-800 text-slate-300">
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={saving} className="bg-primary hover:bg-primary/90 text-white">
                            {saving ? <Loader2 size={16} className="animate-spin mr-2" /> : <Check size={16} className="mr-2" />}
                            {editingInternship ? 'Save Changes' : 'Create Program'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
