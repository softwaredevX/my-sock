'use client';

import { useState, useEffect } from 'react';
import { Search, User, Shield, ShieldCheck, Ban, CheckCircle, Loader2, Mail, Trash2, Edit2, Settings } from 'lucide-react';
import type { Profile } from '@/types';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';

export default function AdminUsersPage() {
    const [users, setUsers] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [editingUser, setEditingUser] = useState<Profile | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const { toast } = useToast();

    async function loadUsers() {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/users');
            const data = await res.json();
            if (data.users) setUsers(data.users);
        } catch {
            toast('Failed to load users', 'error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers();
    }, []);

    async function handleUpdate(userId: string, updates: Partial<Profile>) {
        try {
            const res = await fetch('/api/admin/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, ...updates }),
            });
            if (res.ok) {
                toast('User updated successfully', 'success');
                if (editingUser?.id === userId) {
                    setEditingUser({ ...editingUser, ...updates });
                }
                loadUsers();
            } else {
                throw new Error();
            }
        } catch {
            toast('Failed to update user', 'error');
        }
    }

    async function handleDelete(userId: string) {
        if (!confirm('Are you sure you want to PERMANENTLY delete this user? This action cannot be undone.')) return;

        try {
            const res = await fetch('/api/admin/users', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId }),
            });

            if (res.ok) {
                toast('User deleted successfully', 'success');
                loadUsers();
            } else {
                const data = await res.json();
                throw new Error(data.error || 'Failed to delete user');
            }
        } catch (err: any) {
            toast(err.message || 'Failed to delete user', 'error');
        }
    }

    const filteredUsers = users.filter(u =>
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.full_name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="font-display text-3xl font-bold mb-2">Manage Users</h1>
                <p style={{ color: 'var(--text-dim)' }}>View registered users and manage their roles/access.</p>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="p-4 border-b flex items-center gap-4" style={{ borderColor: 'var(--border)' }}>
                    <div className="input-with-icon flex-1">
                        <Search className="prefix-icon" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            className="input-field"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="text-xs font-medium px-3 py-1.5 rounded-lg glass" style={{ color: 'var(--text-dim)' }}>
                        {filteredUsers.length} Users
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>User Details</th>
                                <th>Role</th>
                                <th>Joined</th>
                                <th>Status</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <Loader2 size={32} className="animate-spin mx-auto mb-3" style={{ color: 'var(--primary)' }} />
                                        <p style={{ color: 'var(--text-dim)' }}>Loading users...</p>
                                    </td>
                                </tr>
                            ) : filteredUsers.length > 0 ? (
                                filteredUsers.map(u => (
                                    <tr key={u.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                                                    style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)', color: '#fff' }}>
                                                    {(u.full_name || u.email)[0].toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-semibold truncate">{u.full_name || 'Anonymous'}</div>
                                                    <div className="text-xs flex items-center gap-1" style={{ color: 'var(--text-dim)' }}>
                                                        <Mail size={10} /> {u.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                                                {u.role.toUpperCase()}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="text-xs" style={{ color: 'var(--text-dim)' }}>
                                                {new Date(u.created_at).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                                                {u.is_active ? 'Active' : 'Banned'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => { setEditingUser(u); setIsEditModalOpen(true); }}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
                                                    title="Edit User"
                                                    style={{ color: 'var(--secondary)' }}>
                                                    <Edit2 size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(u.id)}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
                                                    title="Delete User"
                                                    style={{ color: 'var(--danger)' }}>
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <User size={40} className="mx-auto mb-3 opacity-10" />
                                        <p style={{ color: 'var(--text-dim)' }}>No users found matching your search.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit User Modal */}
            <Modal
                open={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit User Management"
            >
                {editingUser && (
                    <div className="space-y-6 p-1">
                        <div className="flex items-center gap-4 p-4 rounded-xl glass border" style={{ borderColor: 'var(--border)' }}>
                            <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                                style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)', color: '#fff' }}>
                                {(editingUser.full_name || editingUser.email)[0].toUpperCase()}
                            </div>
                            <div>
                                <p className="font-bold">{editingUser.full_name || 'Anonymous'}</p>
                                <p className="text-sm" style={{ color: 'var(--text-dim)' }}>{editingUser.email}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-dim)' }}>User Role</label>
                                <div className="flex flex-col gap-2">
                                    <button
                                        onClick={() => handleUpdate(editingUser.id, { role: 'admin' })}
                                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all ${editingUser.role === 'admin' ? 'bg-primary/20 border-primary text-primary' : 'bg-transparent border-border opacity-60 hover:opacity-100'}`}
                                        style={{ borderColor: editingUser.role === 'admin' ? 'var(--primary)' : 'var(--border)' }}
                                    >
                                        <ShieldCheck size={16} /> Admin
                                    </button>
                                    <button
                                        onClick={() => handleUpdate(editingUser.id, { role: 'user' })}
                                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all ${editingUser.role === 'user' ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' : 'bg-transparent border-border opacity-60 hover:opacity-100'}`}
                                        style={{ borderColor: editingUser.role === 'user' ? 'rgba(94, 96, 206, 0.4)' : 'var(--border)' }}
                                    >
                                        <User size={16} /> Standard User
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-dim)' }}>Account Status</label>
                                <div className="flex flex-col gap-2">
                                    <button
                                        onClick={() => handleUpdate(editingUser.id, { is_active: true })}
                                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all ${editingUser.is_active ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-transparent border-border opacity-60 hover:opacity-100'}`}
                                        style={{ borderColor: editingUser.is_active ? 'rgba(52, 211, 153, 0.4)' : 'var(--border)' }}
                                    >
                                        <CheckCircle size={16} /> Active
                                    </button>
                                    <button
                                        onClick={() => handleUpdate(editingUser.id, { is_active: false })}
                                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all ${!editingUser.is_active ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-transparent border-border opacity-60 hover:opacity-100'}`}
                                        style={{ borderColor: !editingUser.is_active ? 'rgba(248, 113, 113, 0.4)' : 'var(--border)' }}
                                    >
                                        <Ban size={16} /> Banned
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t flex justify-end" style={{ borderColor: 'var(--border)' }}>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="btn-secondary px-6"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
