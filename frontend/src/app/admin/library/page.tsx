"use client";

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from "next/navigation";
import { 
    HardDrive, 
    Plus, 
    Link as LinkIcon, 
    CheckCircle2, 
    AlertCircle, 
    RefreshCcw, 
    PlusCircle,
    Info,
    ArrowLeft,
    Trash2,
    ShieldCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { getDriveFolders, addDriveFolder, getDriveAuthorizeUrl, resetDriveQuotas, deleteDriveFolder } from '@/services/api';
import type { DriveFolder } from '@/types/types';

export default function DriveManagement() {
    const navigate = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();
    
    const [folders, setFolders] = useState<DriveFolder[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    // Form state
    const [newFolderId, setNewFolderId] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        loadFolders();
        
        // Handle OAuth callback status from URL
        const status = searchParams.get('oauth');
        const email = searchParams.get('email');
        const msg = searchParams.get('msg');
        
        if (status === 'success') {
            toast({
                title: "Success",
                description: `Successfully authorized Drive account: ${email}`,
            });
        } else if (status === 'error') {
            toast({
                title: "Authentication Failed",
                description: msg || "Failed to link Google Drive account",
                variant: "destructive"
            });
        }
    }, [searchParams]);

    const loadFolders = async () => {
        setIsLoading(true);
        try {
            const data = await getDriveFolders();
            setFolders(data);
        } catch (error) {
            console.error("Failed to load drive folders:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFolderId.trim()) return;
        
        setIsAdding(true);
        try {
            await addDriveFolder(newFolderId, newEmail || 'Administrator');
            toast({
                title: "Folder Added",
                description: "New folder ID added. Please authorize it to start uploading.",
            });
            setNewFolderId("");
            setNewEmail("");
            loadFolders();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to add folder",
                variant: "destructive"
            });
        } finally {
            setIsAdding(false);
        }
    };

    const handleDeleteFolder = async (id: any) => {
        if (!confirm("Are you sure you want to delete this Drive account connection? This will also clear its connected file metadata from our database (not from Google Drive).")) return;
        try {
            await deleteDriveFolder(id);
            toast({
                title: "Folder Deleted",
                description: "Drive configuration removed successfully.",
            });
            loadFolders();
        } catch (error: any) {
            toast({
                title: "Error Deleting",
                description: error.message || "Failed to delete folder",
                variant: "destructive"
            });
        }
    };

    const handleAuthorize = async (folderId: string) => {
        try {
            const url = await getDriveAuthorizeUrl(folderId);
            if (typeof window !== 'undefined') {
                window.location.href = url;
            }
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to start authorization",
                variant: "destructive"
            });
        }
    };

    const handleResetQuotas = async () => {
        setIsRefreshing(true);
        try {
            await resetDriveQuotas();
            toast({
                title: "Quotas Reset",
                description: "All storage full flags have been cleared.",
            });
            loadFolders();
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to reset quotas",
                variant: "destructive"
            });
        } finally {
            setIsRefreshing(false);
        }
    };

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <AdminLayout 
            title="Drive & Storage" 
            subtitle="Manage your Google Drive accounts for PDF storage and library assets."
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Column: Form & Stats */}
                <div className="space-y-6 lg:col-span-1">
                    <Card className="bg-slate-900/50 border-slate-800 text-white rounded-[2rem] overflow-hidden">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PlusCircle className="text-primary" size={20} /> Add New Account
                            </CardTitle>
                            <CardDescription className="text-slate-400">
                                Link a new Google Drive folder for PDF uploads.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleAddFolder} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Folder ID</label>
                                    <Input 
                                        placeholder="Enter Drive Folder ID"
                                        value={newFolderId}
                                        onChange={(e) => setNewFolderId(e.target.value)}
                                        className="rounded-xl h-11 bg-slate-800 border-slate-700 text-white"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Email / Label (Optional)</label>
                                    <Input 
                                        placeholder="e.g. admin@gmail.com"
                                        value={newEmail}
                                        onChange={(e) => setNewEmail(e.target.value)}
                                        className="rounded-xl h-11 bg-slate-800 border-slate-700 text-white"
                                    />
                                </div>
                                <Button 
                                    type="submit" 
                                    className="w-full rounded-xl bg-primary hover:bg-primary/90 h-11 font-black"
                                    disabled={isAdding}
                                >
                                    {isAdding ? "Adding..." : "Add Folder ID"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900 border-slate-800 text-white rounded-[2rem]">
                        <CardContent className="p-6 space-y-4">
                            <h3 className="font-black flex items-center gap-2">
                                <ShieldCheck className="text-emerald-500" size={18} /> Storage Helper
                            </h3>
                            <div className="text-xs text-slate-400 leading-relaxed space-y-2">
                                <p>1. Go to your Google Drive.</p>
                                <p>2. Create a new folder (e.g., "Library PDFs").</p>
                                <p>3. Copy the ID from the URL (the part after <code>/folders/</code>).</p>
                                <p>4. Add it here and click <strong>Authorize</strong> to link your Gmail account.</p>
                            </div>
                            <Button 
                                variant="outline" 
                                className="w-full rounded-xl border-slate-700 hover:bg-slate-800 text-slate-300 h-10 font-bold"
                                onClick={handleResetQuotas}
                                disabled={isRefreshing}
                            >
                                <RefreshCcw size={16} className={`mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                                Reset Storage Quotas
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Account List */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="bg-slate-900 border-slate-800 text-white rounded-[2rem] overflow-hidden min-h-[400px]">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                    <HardDrive className="text-primary" size={20} /> Authorized Accounts
                                </CardTitle>
                                <CardDescription className="text-slate-400">
                                    System will automatically rotate between active accounts.
                                </CardDescription>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={loadFolders}
                                className="text-slate-400 hover:text-white"
                            >
                                <RefreshCcw size={16} className={isLoading ? 'animate-spin' : ''} />
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {isLoading ? (
                                <div className="space-y-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-24 bg-slate-800/50 rounded-2xl animate-pulse" />
                                    ))}
                                </div>
                            ) : folders.length === 0 ? (
                                <div className="py-20 text-center space-y-4">
                                    <Info className="mx-auto text-slate-700" size={48} />
                                    <p className="text-slate-400 font-medium font-bold">No Drive accounts configured yet.</p>
                                </div>
                            ) : (
                                folders.map((folder) => {
                                    const percent = (folder.storage_used_bytes / folder.storage_limit_bytes) * 100;
                                    const isAuthorized = folder.refresh_token && folder.refresh_token.length > 0;
                                    
                                    return (
                                        <div key={folder.id} className="p-6 bg-slate-800/30 border border-slate-800/50 rounded-2xl space-y-4 hover:border-slate-700 transition-all group">
                                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isAuthorized ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-400'}`}>
                                                        <HardDrive size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-sm">{folder.email_owner}</p>
                                                        <p className="text-[10px] font-black uppercase tracking-tighter text-slate-500 font-mono">ID: {folder.folder_id}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {!isAuthorized ? (
                                                        <Button 
                                                            size="sm" 
                                                            className="bg-orange-500 hover:bg-orange-600 text-white font-black rounded-lg h-9"
                                                            onClick={() => handleAuthorize(folder.folder_id)}
                                                        >
                                                            <LinkIcon size={14} className="mr-2" /> Authorize Account
                                                        </Button>
                                                    ) : (
                                                        <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black tracking-widest text-[9px] px-2 py-1">
                                                            ACTIVE & LINKED
                                                        </Badge>
                                                    )}
                                                    {folder.storage_full && (
                                                        <Badge variant="destructive" className="font-black tracking-widest text-[9px] px-2 py-1">
                                                            FULL
                                                        </Badge>
                                                    )}
                                                    <Button 
                                                        variant="ghost" 
                                                        className="text-slate-400 hover:text-red-500 rounded-xl hover:bg-red-500/10 h-8 w-8 p-0"
                                                        onClick={() => handleDeleteFolder(folder.id)}
                                                        title="Delete Connection"
                                                    >
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                                    <span className="text-slate-500">Storage Usage ({percent.toFixed(1)}%)</span>
                                                    <span className="text-slate-300">{formatBytes(folder.storage_used_bytes)} / {formatBytes(folder.storage_limit_bytes)}</span>
                                                </div>
                                                <Progress value={percent} className="h-1.5 bg-slate-700" indicatorClassName={percent > 90 ? 'bg-red-500' : 'bg-primary'} />
                                            </div>

                                            <div className="flex items-center justify-between pt-2 border-t border-slate-800/50 text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                                                <span>Last Used: {folder.last_used_at ? new Date(folder.last_used_at).toLocaleString() : 'Never'}</span>
                                                <span className="opacity-0 group-hover:opacity-100 transition-opacity">Ready for Uploads ✨</span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </CardContent>
                    </Card>
                </div>

            </div>
        </AdminLayout>
    );
}
