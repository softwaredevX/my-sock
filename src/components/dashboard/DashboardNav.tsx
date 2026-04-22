'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    BookOpen,
    User,
    Users,
    BarChart3,
    MessageSquare,
    LogOut,
    Shield,
} from 'lucide-react';
import { logout } from '@/app/actions/auth';

interface NavItem {
    label: string;
    href: string;
    icon: React.ElementType;
}

const userLinks: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Books', href: '/dashboard/books', icon: BookOpen },
    { label: 'Profile', href: '/dashboard/profile', icon: User },
];

const adminLinks: NavItem[] = [
    { label: 'Overview', href: '/admin', icon: BarChart3 },
    { label: 'Books', href: '/admin/books', icon: BookOpen },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Messages', href: '/admin/messages', icon: MessageSquare },
];

interface Props {
    isAdmin?: boolean;
    userEmail?: string;
    userName?: string;
}

export default function DashboardNav({ isAdmin = false, userEmail, userName }: Props) {
    const pathname = usePathname();
    const links = isAdmin ? adminLinks : userLinks;

    return (
        <aside className="w-64 shrink-0 h-screen sticky top-0 flex flex-col glass border-r"
            style={{ borderColor: 'var(--border)' }}>
            {/* Logo */}
            <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
                <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-lg">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                        style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)' }}>O</div>
                    Open<span style={{ color: 'var(--accent)' }}>Books</span>
                </Link>
                {isAdmin && (
                    <div className="mt-2 flex items-center gap-1.5">
                        <Shield size={12} style={{ color: 'var(--text-accent)' }} />
                        <span className="text-xs font-semibold" style={{ color: 'var(--text-accent)' }}>Admin Panel</span>
                    </div>
                )}
            </div>

            {/* Nav Links */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {links.map(({ label, href, icon: Icon }) => {
                    const isActive = pathname === href || (href !== '/admin' && href !== '/dashboard' && pathname.startsWith(href));
                    return (
                        <Link key={href} href={href}
                            className={`sidebar-link ${isActive ? 'active' : ''}`}>
                            <Icon size={17} />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            {/* User Info + Logout */}
            <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <div className="mb-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold uppercase shrink-0"
                            style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)', color: '#fff' }}>
                            {(userName || userEmail || '?')[0]}
                        </div>
                        <div className="min-w-0">
                            {userName && <p className="text-sm font-medium truncate">{userName}</p>}
                            <p className="text-xs truncate" style={{ color: 'var(--text-dim)' }}>{userEmail}</p>
                        </div>
                    </div>
                </div>
                <form action={logout}>
                    <button type="submit" className="sidebar-link w-full text-left"
                        style={{ color: 'var(--danger)' }}>
                        <LogOut size={16} />
                        Sign Out
                    </button>
                </form>
            </div>
        </aside>
    );
}
