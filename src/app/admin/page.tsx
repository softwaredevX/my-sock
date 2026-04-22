import { BookOpen, Users, MessageSquare, Mail, TrendingUp, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/server';

async function getStats() {
    const adminSupabase = createAdminClient();

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weekFilter = oneWeekAgo.toISOString();

    const [
        { count: totalBooks },
        { count: totalUsers },
        { count: totalMessages },
        { count: totalSubscribers },
        { count: newUsersThisWeek },
        { count: newBooksThisWeek },
    ] = await Promise.all([
        adminSupabase.from('books').select('*', { count: 'exact', head: true }).eq('is_active', true),
        adminSupabase.from('profiles').select('*', { count: 'exact', head: true }),
        adminSupabase.from('contact_messages').select('*', { count: 'exact', head: true }),
        adminSupabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true }).eq('is_active', true),
        adminSupabase.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekFilter),
        adminSupabase.from('books').select('*', { count: 'exact', head: true }).gte('created_at', weekFilter),
    ]);

    return {
        totalBooks: totalBooks || 0,
        totalUsers: totalUsers || 0,
        totalMessages: totalMessages || 0,
        totalSubscribers: totalSubscribers || 0,
        newUsersThisWeek: newUsersThisWeek || 0,
        newBooksThisWeek: newBooksThisWeek || 0,
    };
}

export default async function AdminPage() {
    const stats = await getStats();

    const cards = [
        { label: 'Total Books', value: stats?.totalBooks || 0, icon: BookOpen, color: 'var(--primary)', trend: `+${stats?.newBooksThisWeek} this week` },
        { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'var(--secondary)', trend: `+${stats?.newUsersThisWeek} this week` },
        { label: 'Messages', value: stats?.totalMessages || 0, icon: MessageSquare, color: 'var(--accent)', trend: 'Action required' },
        { label: 'Subscribers', value: stats?.totalSubscribers || 0, icon: Mail, color: 'var(--text-accent)', trend: 'Active growth' },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="font-display text-3xl font-bold mb-2">Admin Overview</h1>
                <p style={{ color: 'var(--text-dim)' }}>Monitor your application's growth and manage resources.</p>
            </div>

            {/* KPI Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card, i) => (
                    <div key={card.label} className="kpi-card flex flex-col gap-4"
                        style={{ animationDelay: `${i * 0.1}s` }}>
                        <div className="flex items-center justify-between">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                                style={{ background: `${card.color}15`, border: `1px solid ${card.color}30` }}>
                                <card.icon size={18} style={{ color: card.color }} />
                            </div>
                            <div className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--success)' }}>
                                <TrendingUp size={12} />
                                <span>{card.trend}</span>
                            </div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold font-display">{card.value}</div>
                            <div className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-dim)' }}>{card.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Recent Activity Mock */}
                <div className="glass-card p-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Recent Activity</h2>
                        <button className="text-xs font-medium" style={{ color: 'var(--text-accent)' }}>View Logs</button>
                    </div>
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="flex gap-4 p-3 rounded-xl transition-colors hover:bg-white/5">
                                <div className="w-2 h-2 rounded-full mt-2" style={{ background: i % 2 === 0 ? 'var(--primary)' : 'var(--secondary)' }} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium">New user registered: user_{i}@example.com</p>
                                    <p className="text-xs" style={{ color: 'var(--text-dim)' }}>{i * 10} minutes ago</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="glass-card p-6 space-y-6">
                    <h2 className="font-display text-lg font-bold">Quick Actions</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {[
                            { label: 'Add New Book', href: '/admin/books', color: 'var(--primary)' },
                            { label: 'Manage Users', href: '/admin/users', color: 'var(--secondary)' },
                            // { label: 'Read Messages', href: '/admin/messages', color: 'var(--accent)' },
                            // { label: 'View Analytics', href: '/admin', color: 'var(--text-accent)' },
                        ].map(action => (
                            <Link key={action.label} href={action.href}
                                className="p-4 rounded-xl border flex items-center justify-between group transition-all hover:bg-white/5"
                                style={{ borderColor: 'var(--border)' }}>
                                <span className="text-sm font-medium">{action.label}</span>
                                <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" style={{ color: action.color }} />
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
