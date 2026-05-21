"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  User, Shield, ShieldOff, Trash2, ShieldCheck,
  Search, UserPlus, Users, ChevronDown, Filter
} from 'lucide-react';
import { getAllUsers, updateUserRole, deleteUser } from '@/services/api';
import type { Profile } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/components/admin/AdminLayout';

type RoleFilter = 'all' | 'user' | 'admin' | 'super_admin';

export default function AdminUsers() {
  const { profile, loading } = useAuth();
  const navigate = useRouter();
  const { toast } = useToast();
  const [users, setUsers] = useState<Profile[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [newRole, setNewRole] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  useEffect(() => {
    if (loading) return;

    // Only super_admin can access this page — no hardcoded password
    if (!profile || profile.role !== 'super_admin') {
      toast({
        title: 'Access Denied',
        description: 'Only Super Admins can manage users.',
        variant: 'destructive',
      });
      navigate.push('/admin');
      return;
    }

    loadUsers();
  }, [profile, loading]);

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    const data = await getAllUsers();
    setUsers(data);
    setIsLoadingUsers(false);
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = (u.full_name || u.username || u.email || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleDeleteClick = (user: Profile) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  const handleRoleClick = (user: Profile, targetRole: string) => {
    setSelectedUser(user);
    setNewRole(targetRole);
    setRoleDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;

    if (selectedUser.id === profile?.id) {
      toast({ title: 'Error', description: 'You cannot delete your own account', variant: 'destructive' });
      setDeleteDialogOpen(false);
      return;
    }

    setIsProcessing(true);
    const result = await deleteUser(selectedUser.id);
    setIsProcessing(false);

    if (result.error) {
      toast({ title: 'Error', description: result.error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: `User ${selectedUser.username || selectedUser.full_name} has been deleted` });
      loadUsers();
    }

    setDeleteDialogOpen(false);
    setSelectedUser(null);
  };

  const handleRoleConfirm = async () => {
    if (!selectedUser || !newRole) return;

    if (selectedUser.id === profile?.id) {
      toast({ title: 'Error', description: 'You cannot change your own role', variant: 'destructive' });
      setRoleDialogOpen(false);
      return;
    }

    setIsProcessing(true);
    const result = await updateUserRole(selectedUser.id, newRole);
    setIsProcessing(false);

    if (result.error) {
      toast({ title: 'Error', description: result.error.message, variant: 'destructive' });
    } else {
      const roleName = newRole === 'admin' ? 'Instructor/Admin' : newRole === 'super_admin' ? 'Super Admin' : 'Student';
      toast({
        title: 'Role Updated',
        description: `${selectedUser.username || selectedUser.full_name} is now ${roleName}`,
      });
      loadUsers();
    }

    setRoleDialogOpen(false);
    setSelectedUser(null);
    setNewRole('');
  };

  const getRoleBadge = (role: string | undefined) => {
    switch (role) {
      case 'super_admin':
        return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] font-black">⚡ Super Admin</Badge>;
      case 'admin':
        return <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-black">📋 Instructor</Badge>;
      default:
        return <Badge className="bg-slate-700/50 text-slate-300 border-slate-600 text-[10px] font-black">👤 Student</Badge>;
    }
  };

  const userCounts = {
    all: users.length,
    user: users.filter(u => u.role === 'user' || !u.role).length,
    admin: users.filter(u => u.role === 'admin').length,
    super_admin: users.filter(u => u.role === 'super_admin').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <AdminLayout
      title="Manage Users"
      subtitle="View all users, assign roles, and manage team members."
    >
      {/* Role Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {([
          { key: 'all' as RoleFilter, label: 'All Users', count: userCounts.all, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { key: 'user' as RoleFilter, label: 'Students', count: userCounts.user, icon: User, color: 'text-slate-400', bg: 'bg-slate-700/30 border-slate-700' },
          { key: 'admin' as RoleFilter, label: 'Instructors', count: userCounts.admin, icon: Shield, color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
          { key: 'super_admin' as RoleFilter, label: 'Super Admins', count: userCounts.super_admin, icon: ShieldCheck, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
        ]).map((item) => (
          <button
            key={item.key}
            onClick={() => setRoleFilter(item.key)}
            className={`p-4 rounded-2xl border text-left transition-all ${roleFilter === item.key
              ? `${item.bg} ring-2 ring-offset-2 ring-offset-slate-950 ring-primary/30`
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
          >
            <item.icon className={`w-5 h-5 ${item.color} mb-2`} />
            <p className="text-2xl font-black text-white">{isLoadingUsers ? '—' : item.count}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{item.label}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <Input
          placeholder="Search by name, email, or username..."
          className="pl-11 h-12 bg-slate-900 border-slate-800 text-white placeholder:text-slate-500 rounded-2xl text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoadingUsers ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-[2rem] p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-slate-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 bg-slate-800 rounded" />
                  <div className="h-3 w-full bg-slate-800/50 rounded" />
                </div>
              </div>
              <div className="h-8 w-24 bg-slate-800 rounded-full" />
            </div>
          ))
        ) : (
          filteredUsers.map((user) => {
            const isCurrentUser = user.id === profile?.id;
            const isSuperAdminUser = user.role === 'super_admin';
            const isAdminUser = user.role === 'admin';

            return (
              <Card key={user.id} className="bg-slate-900 border border-slate-800 shadow-xl shadow-black/20 group hover:border-slate-700 transition-all rounded-[2rem]">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4">
                    {/* User Info */}
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-sm font-bold ${isSuperAdminUser ? 'bg-amber-500/10 text-amber-400' : isAdminUser ? 'bg-primary/10 text-primary' : 'bg-slate-800 text-slate-400'
                        }`}>
                        {(user.full_name || user.username || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white truncate text-sm">
                          {user.full_name || user.username}
                          {isCurrentUser && <span className="text-xs text-slate-500 ml-1">(You)</span>}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      </div>
                    </div>

                    {/* Role Badge */}
                    <div className="flex items-center justify-between">
                      {getRoleBadge(user.role)}
                      {user.is_verified && (
                        <span className="text-[10px] text-emerald-400 font-bold">✓ Verified</span>
                      )}
                    </div>

                    {/* Action Buttons — only for non-self users */}
                    {!isCurrentUser && (
                      <div className="flex gap-2 flex-wrap">
                        {/* Make Instructor */}
                        {!isAdminUser && !isSuperAdminUser && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRoleClick(user, 'admin')}
                            className="flex-1 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 text-xs font-bold"
                          >
                            <Shield size={14} className="mr-1" />
                            Make Instructor
                          </Button>
                        )}

                        {/* Remove Admin (demote to user) */}
                        {isAdminUser && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRoleClick(user, 'user')}
                            className="flex-1 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border-orange-500/20 text-xs font-bold"
                          >
                            <ShieldOff size={14} className="mr-1" />
                            Remove Instructor
                          </Button>
                        )}

                        {/* Delete — can't delete super admins */}
                        {!isSuperAdminUser && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteClick(user)}
                            className="rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border-red-500/20"
                          >
                            <Trash2 size={14} />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {!isLoadingUsers && filteredUsers.length === 0 && (
        <div className="text-center py-16">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-lg font-bold text-slate-400">No users found</p>
          <p className="text-sm text-slate-500">Try adjusting your search or filter.</p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-2xl bg-slate-900 border-slate-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-400">
              <Trash2 size={20} /> Delete User
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete <strong className="text-white">{selectedUser?.full_name || selectedUser?.username}</strong>?
              This action cannot be undone and will permanently delete all their data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl bg-slate-800 border-slate-700 text-white hover:bg-slate-700" disabled={isProcessing}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isProcessing}
              className="rounded-xl bg-red-600 text-white hover:bg-red-700"
            >
              {isProcessing ? 'Deleting...' : 'Delete User'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Role Change Confirmation Dialog */}
      <AlertDialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <AlertDialogContent className="rounded-2xl bg-slate-900 border-slate-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Shield size={20} className="text-primary" /> Change Role
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              {newRole === 'admin' ? (
                <>
                  Make <strong className="text-white">{selectedUser?.full_name || selectedUser?.username}</strong> an <strong className="text-primary">Instructor/Admin</strong>?
                  <br /><br />
                  They will be able to:
                  <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                    <li>Upload and manage their own courses</li>
                    <li>Create mock tests</li>
                    <li>Answer student doubts</li>
                  </ul>
                  <br />
                  <span className="text-xs text-amber-400">⚠ They will NOT be able to see other instructors' content or manage users.</span>
                </>
              ) : (
                <>
                  Remove instructor privileges from <strong className="text-white">{selectedUser?.full_name || selectedUser?.username}</strong>?
                  <br /><br />
                  They will become a regular student and lose access to the admin panel.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl bg-slate-800 border-slate-700 text-white hover:bg-slate-700" disabled={isProcessing}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRoleConfirm}
              disabled={isProcessing}
              className={`rounded-xl ${newRole === 'admin' ? 'bg-primary hover:bg-primary/90' : 'bg-orange-600 hover:bg-orange-700'} text-white`}
            >
              {isProcessing ? 'Updating...' : newRole === 'admin' ? 'Make Instructor' : 'Remove Instructor'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
