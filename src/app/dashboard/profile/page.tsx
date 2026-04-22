import { createClient } from '@/lib/supabase/server';
import { ensureProfile } from '@/lib/ensure-profile';
import { User, Mail, Shield, Calendar, Save, Loader2 } from 'lucide-react';
import { updateProfile } from '@/app/actions/auth';

export default async function ProfilePage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const profile = await ensureProfile(supabase, user!.id, user!.email || '', user?.user_metadata?.full_name);

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
            <div>
                <h1 className="font-display text-3xl font-bold mb-2">My Profile</h1>
                <p style={{ color: 'var(--text-dim)' }}>Manage your account settings and preferences.</p>
            </div>

            <div className="grid gap-8">
                {/* Profile Card */}
                <div className="glass-card overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-[#5e60ce] to-[#48bfe3] opacity-20" />
                    <div className="px-8 pb-8">
                        <div className="relative -mt-12 mb-6">
                            <div className="w-24 h-24 rounded-2xl glass flex items-center justify-center text-4xl font-bold border-4 border-slate-900"
                                style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)' }}>
                                {profile?.full_name?.[0] || user?.email?.[0].toUpperCase()}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
                                    style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)' }}>
                                    <Mail size={14} /> {user?.email}
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
                                    style={{ background: 'rgba(94,96,206,0.15)', color: 'var(--text-accent)' }}>
                                    <Shield size={14} /> {profile?.role?.toUpperCase()}
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
                                    style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)' }}>
                                    <Calendar size={14} /> Joined {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Today'}
                                </div>
                            </div>

                            <div className="divider" />

                            <form action={updateProfile} className="space-y-6">
                                <div className="grid sm:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Full Name</label>
                                        <div className="relative">
                                            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-dim)' }} />
                                            <input
                                                name="full_name"
                                                type="text"
                                                defaultValue={profile?.full_name}
                                                className="input-field pl-10"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Biography</label>
                                    <textarea
                                        name="bio"
                                        rows={4}
                                        defaultValue={profile?.bio}
                                        className="input-field resize-none"
                                        placeholder="Tell us a little about yourself..."
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <button type="submit" className="btn-primary">
                                        <Save size={18} />
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Account Status */}
                <div className="glass-card p-6 flex items-center justify-between">
                    <div>
                        <h3 className="font-bold mb-1">Account Visibility</h3>
                        <p className="text-xs" style={{ color: 'var(--text-dim)' }}>Your account is currently active and in good standing.</p>
                    </div>
                    <div className="badge badge-success">ACTIVE</div>
                </div>
            </div>
        </div>
    );
}
