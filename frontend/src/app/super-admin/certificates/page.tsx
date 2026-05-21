"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import {
    Award, Briefcase, FolderOpen, Search, Download,
    ShieldCheck, CheckCircle2, User as UserIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { getAllUsers, generateCertificate } from '@/services/api';

type CertType = 'INTERNSHIP' | 'PROJECT';

export default function SuperAdminCertificates() {
    const { profile } = useAuth();
    const router = useRouter();
    const [users, setUsers] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [certType, setCertType] = useState<CertType>('INTERNSHIP');
    const [title, setTitle] = useState('');
    const [generating, setGenerating] = useState(false);
    const [result, setResult] = useState<any | null>(null);

    useEffect(() => {
        if (profile?.role !== 'super_admin') {
            router.push('/403');
            return;
        }
        getAllUsers().then(setUsers);
    }, [profile, router]);

    const filteredUsers = users.filter(u =>
        (u.full_name || u.username || u.email || '')
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
    );

    const handleGenerate = async () => {
        if (!selectedUser || !title.trim()) return;
        setGenerating(true);
        setResult(null);
        try {
            const res = await generateCertificate({
                user_id: selectedUser.id,
                type: certType,
                title: title.trim(),
                score: 100,
            });
            setResult(res);
        } catch (error) {
            console.error('Failed to generate certificate:', error);
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-950">
            <AdminSidebar />
            <main className="flex-1 lg:ml-72 p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-xl bg-cyan-500/10">
                            <Award className="w-6 h-6 text-cyan-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-black text-white">Generate Certificates</h1>
                            <p className="text-sm text-slate-400">Issue Offer Letters, Internship & Project Completion certificates</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left: User Selection */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                            <UserIcon className="w-4 h-4 text-primary" />
                            Select Student
                        </h2>

                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <Input
                                placeholder="Search by name or email..."
                                className="pl-9 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                            {filteredUsers.slice(0, 20).map((u) => (
                                <button
                                    key={u.id}
                                    onClick={() => setSelectedUser(u)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all text-sm ${
                                        selectedUser?.id === u.id
                                            ? 'bg-primary/20 border border-primary/30 text-white'
                                            : 'text-slate-300 hover:bg-slate-800/50'
                                    }`}
                                >
                                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                                        {(u.full_name || u.username || 'U').charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold truncate">{u.full_name || u.username}</p>
                                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                                    </div>
                                    {selectedUser?.id === u.id && (
                                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                                    )}
                                </button>
                            ))}
                            {filteredUsers.length === 0 && (
                                <p className="text-center text-sm text-slate-500 py-8">No users found</p>
                            )}
                        </div>
                    </div>

                    {/* Right: Certificate Form */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                            <Award className="w-4 h-4 text-primary" />
                            Certificate Details
                        </h2>

                        {/* Type Selector */}
                        <div className="grid grid-cols-2 gap-3 mb-5">
                            <button
                                onClick={() => setCertType('INTERNSHIP')}
                                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all border ${
                                    certType === 'INTERNSHIP'
                                        ? 'bg-primary/20 border-primary/30 text-primary'
                                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-white'
                                }`}
                            >
                                <Briefcase className="w-4 h-4" />
                                Internship
                            </button>
                            <button
                                onClick={() => setCertType('PROJECT')}
                                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all border ${
                                    certType === 'PROJECT'
                                        ? 'bg-primary/20 border-primary/30 text-primary'
                                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-white'
                                }`}
                            >
                                <FolderOpen className="w-4 h-4" />
                                Project
                            </button>
                        </div>

                        {/* Title Input */}
                        <label className="block text-sm font-semibold text-slate-300 mb-2">
                            Certificate Title
                        </label>
                        <Input
                            placeholder={certType === 'INTERNSHIP' ? 'e.g., Python Development Internship' : 'e.g., E-Commerce Website Project'}
                            className="mb-4 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />

                        {/* Selected User Preview */}
                        {selectedUser && (
                            <div className="mb-5 p-3 rounded-xl bg-slate-800/50 border border-slate-700 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                                    {(selectedUser.full_name || selectedUser.username || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">{selectedUser.full_name || selectedUser.username}</p>
                                    <p className="text-xs text-slate-400">{selectedUser.email}</p>
                                </div>
                            </div>
                        )}

                        {/* Generate Button */}
                        <Button
                            className="w-full h-12 font-bold text-base rounded-xl"
                            disabled={!selectedUser || !title.trim() || generating}
                            onClick={handleGenerate}
                        >
                            {generating ? 'Generating...' : `Generate ${certType === 'INTERNSHIP' ? 'Internship' : 'Project'} Certificate`}
                        </Button>

                        {/* Success Result */}
                        {result && (
                            <div className="mt-5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                    <p className="text-sm font-bold text-emerald-400">Certificate Generated!</p>
                                </div>
                                <p className="text-xs text-slate-300 mb-1">
                                    Certificate No: <span className="font-mono text-white">{result.certificate_no}</span>
                                </p>
                                <p className="text-xs text-slate-400">{result.message}</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
