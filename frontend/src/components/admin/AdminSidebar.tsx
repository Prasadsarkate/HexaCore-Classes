"use client";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
    LayoutDashboard,
    BookOpen,
    Users,
    FileText,
    Settings,
    Menu,
    X,
    ChevronRight,
    LogOut,
    Star,
    ClipboardList,
    Cpu,
    HardDrive,
    Award,
    Video,
    ShieldCheck,
    BarChart3,
    Upload,
    Briefcase,
    Tag,
    CreditCard,
    ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const SHARED_ITEMS = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'My Videos', path: '/admin/playlists', icon: Video },
    { name: 'Manage Tests', path: '/admin/tests', icon: ClipboardList },
];

const SUPER_ADMIN_GROUPS = [
    {
        label: 'User & HR',
        items: [
            { name: 'All Users', path: '/admin/users', icon: Users },
            { name: 'Manage Internships', path: '/admin/internships', icon: Briefcase },
            { name: 'Manage Certificates', path: '/admin/certificates', icon: Award },
        ]
    },
    {
        label: 'Sales & Finance',
        items: [
            { name: 'Payments & Revenue', path: '/admin/payments', icon: CreditCard },
            { name: 'Discount Codes', path: '/admin/discounts', icon: Tag },
            { name: 'Manage Credits', path: '/admin/credits', icon: Star },
        ]
    },
    {
        label: 'System & Operations',
        items: [
            { name: 'Operations Hub', path: '/ops-admin', icon: Briefcase },
            { name: 'Platform Analytics', path: '/super-admin', icon: BarChart3 },
            { name: 'Manage Articles', path: '/admin/articles', icon: FileText },
            { name: 'Interview Prep', path: '/admin/interview-prep', icon: FileText },
            { name: 'Projects', path: '/admin/projects', icon: Briefcase },
            { name: 'Manage Drive', path: '/admin/library', icon: HardDrive },
            { name: 'AI Automation', path: '/admin/ai-automation', icon: Cpu },
            { name: 'Settings', path: '/admin/settings', icon: Settings },
        ]
    }
];

export default function AdminSidebar() {
    const navigate = useRouter();
    const location = usePathname();
    const { profile, signOut } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
        'User & HR': true,
        'Sales & Finance': false,
        'System & Operations': false
    });

    const toggleGroup = (label: string) => {
        setOpenGroups(prev => ({ ...prev, [label]: !prev[label] }));
    };

    const isSuperAdmin = profile?.role === 'super_admin';

    return (
        <>
            {/* Mobile Toggle */}
            <Button
                variant="ghost"
                size="icon"
                className="fixed top-4 left-4 z-50 lg:hidden bg-slate-900 border border-slate-800 text-white shadow-xl rounded-xl hover:bg-slate-800"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </Button>

            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed top-0 left-0 bottom-0 z-40 w-64 lg:w-72 bg-slate-950 border-r border-slate-800 text-white transition-transform duration-300
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="flex flex-col h-full p-4 sm:p-6">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-primary p-2 rounded-xl">
                            <BookOpen className="text-white w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-black text-lg tracking-tight leading-tight">
                                HexaCore
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                                {isSuperAdmin ? 'Owner Panel' : 'Instructor Panel'}
                            </span>
                        </div>
                    </div>

                    {/* Role Badge */}
                    {isSuperAdmin && (
                        <div className="mb-4 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-amber-400" />
                            <span className="text-xs font-bold text-amber-400">Owner Access — Full Control</span>
                        </div>
                    )}

                    {/* Navigation */}
                    <nav className="flex-1 space-y-0.5 overflow-y-auto pr-1 custom-scrollbar">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 px-3">Content</p>
                        {SHARED_ITEMS.map((item) => {
                            const isActive = location === item.path;
                            return (
                                <button
                                    key={item.path}
                                    onClick={() => {
                                        navigate.push(item.path);
                                        setIsOpen(false);
                                    }}
                                    className={`
                                        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group
                                        ${isActive
                                            ? "bg-primary text-white shadow-lg shadow-primary/20"
                                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                                        }
                                    `}
                                >
                                    <item.icon size={18} className={isActive ? "" : "group-hover:scale-110 transition-transform"} />
                                    <span className="flex-1 text-left">{item.name}</span>
                                    {isActive && <ChevronRight size={14} />}
                                </button>
                            );
                        })}

                        {isSuperAdmin && (
                            <>
                                <div className="pt-4 pb-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-3">Administration</p>
                                </div>
                                {SUPER_ADMIN_GROUPS.map((group) => {
                                    const isGroupOpen = openGroups[group.label];
                                    const hasActiveItem = group.items.some(item => location === item.path);
                                    
                                    return (
                                        <div key={group.label} className="mb-2">
                                            <button
                                                onClick={() => toggleGroup(group.label)}
                                                className={`
                                                    w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200
                                                    ${hasActiveItem && !isGroupOpen ? 'text-primary' : 'text-slate-400 hover:text-white'}
                                                `}
                                            >
                                                <span>{group.label}</span>
                                                <ChevronDown 
                                                    size={14} 
                                                    className={`transition-transform duration-200 ${isGroupOpen ? 'rotate-180' : ''}`}
                                                />
                                            </button>
                                            
                                            <div className={`overflow-hidden transition-all duration-300 ${isGroupOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                                                <div className="pl-2 pr-1 py-1 space-y-0.5 border-l border-white/5 ml-4 mt-1">
                                                    {group.items.map((item) => {
                                                        const isActive = location === item.path;
                                                        return (
                                                            <button
                                                                key={item.path}
                                                                onClick={() => {
                                                                    navigate.push(item.path);
                                                                    setIsOpen(false);
                                                                }}
                                                                className={`
                                                                    w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group
                                                                    ${isActive
                                                                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                                                                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                                                                    }
                                                                `}
                                                            >
                                                                <item.icon size={16} className={isActive ? "" : "group-hover:scale-110 transition-transform"} />
                                                                <span className="flex-1 text-left">{item.name}</span>
                                                                {isActive && <ChevronRight size={14} />}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </>
                        )}
                    </nav>

                    {/* Footer */}
                    <div className="pt-4 border-t border-white/5 mt-auto">
                        <div className="flex items-center gap-3 px-3 py-2 mb-2">
                            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300">
                                {profile?.full_name?.charAt(0)?.toUpperCase() || 'A'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{profile?.full_name || 'Admin'}</p>
                                <p className="text-[10px] text-slate-500 truncate">{profile?.email || ''}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => signOut()}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all group"
                        >
                            <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
                            <span>Log Out</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
