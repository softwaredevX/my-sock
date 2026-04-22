'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Menu, X, LogIn, LayoutDashboard, User, LogOut, Shield } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function PublicHeader() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState<{ role?: string; full_name?: string; email?: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    useEffect(() => {
        const supabase = createClient();

        async function fetchProfile(userId: string, email: string, metadataName?: string, metadataRole?: string) {
            try {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role, full_name, email')
                    .eq('id', userId)
                    .maybeSingle();
                setUser({
                    role: profile?.role || metadataRole,
                    full_name: profile?.full_name || metadataName,
                    email: profile?.email || email
                });
            } catch (err) {
                setUser({ email, full_name: metadataName, role: metadataRole });
            } finally {
                setLoading(false);
            }
        }

        // Initialize with session if it exists
        const init = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                await fetchProfile(
                    session.user.id,
                    session.user.email || '',
                    session.user.user_metadata?.full_name,
                    session.user.user_metadata?.role
                );
            } else {
                setUser(null);
                setLoading(false);
            }
        };

        init();

        // Handle auth state changes
        const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
            if (session?.user) {
                fetchProfile(
                    session.user.id,
                    session.user.email || '',
                    session.user.user_metadata?.full_name,
                    session.user.user_metadata?.role
                );
            } else {
                setUser(null);
                setLoading(false);
            }
        });

        return () => {
            if (listener?.subscription) {
                listener.subscription.unsubscribe();
            }
        };
    }, [pathname]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSignOut = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        // The onAuthStateChange listener will handle the UI update
        // We can also force a refresh or redirect if needed
        window.location.href = '/auth/login';
    };

    const navLinks = [
        { label: 'Home', href: '/' },
        { label: 'Books', href: '/#books' },
        { label: 'Features', href: '/#features' },
        { label: 'Contact', href: '/#contact' },
    ];

    const getInitials = (name: string) => {
        if (!name) return 'U';
        const parts = name.trim().split(/\s+/);
        if (parts.length === 1) {
            const word = parts[0];
            if (word.length === 0) return '?';
            if (word.length === 1) return word[0].toUpperCase();
            return (word[0] + word[word.length - 1]).toUpperCase();
        }
        const first = parts[0][0];
        const last = parts[parts.length - 1][0];
        return (first + last).toUpperCase();
    };

    const isAuthPage = pathname?.startsWith('/auth');

    return !isAuthPage ? (
        <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass border-b' : 'bg-transparent'
            }`} style={{ borderColor: scrolled ? 'var(--border)' : 'transparent' }}>
            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-xl">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)' }}>
                        <BookOpen size={16} className="text-white" />
                    </div>
                    Open<span style={{ color: 'var(--accent)' }}>Books</span>
                </Link>

                {/* Desktop nav */}
                <nav className="hidden md:flex items-center gap-1">
                    {navLinks.map(link => (
                        <Link key={link.label} href={link.href}
                            className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:bg-white/5"
                            style={{ color: 'var(--text-dim)' }}>
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Desktop CTA */}
                <div className="hidden md:flex items-center gap-3">
                    {loading ? (
                        <div className="w-10 h-10 skeleton rounded-full" />
                    ) : user ? (
                        <div className="relative">
                            <button
                                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all hover:scale-105 active:scale-95"
                                style={{ background: 'linear-gradient(135deg, var(--primary), #7c3aed)', color: '#fff' }}
                            >
                                {getInitials(user.full_name || user.email || 'User')}
                            </button>

                            {profileMenuOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)} />
                                    <div className="absolute right-0 mt-3 w-64 border rounded-2xl p-2 z-50 animate-fade-in shadow-2xl"
                                        style={{
                                            borderColor: 'var(--border)',
                                            background: 'rgba(13, 21, 38, 0.95)',
                                            backdropFilter: 'blur(20px)',
                                            boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                                        }}>
                                        <div className="p-3 mb-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                            <p className="text-sm font-medium truncate">{user.full_name || 'User'}</p>
                                            <p className="text-xs truncate" style={{ color: 'var(--text-dim)' }}>{user.email}</p>
                                            {user.role === 'admin' && (
                                                <div className="mt-2 flex items-center gap-1.5">
                                                    <Shield size={12} style={{ color: 'var(--text-accent)' }} />
                                                    <span className="text-xs font-semibold" style={{ color: 'var(--text-accent)' }}>Admin Profile</span>
                                                </div>
                                            )}
                                        </div>

                                        {user.role === 'admin' && (
                                            <Link href="/admin" onClick={() => setProfileMenuOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-white/5"
                                                style={{ color: 'var(--text-accent)' }}>
                                                <Shield size={16} /> Admin Panel
                                            </Link>
                                        )}
                                        <Link href="/dashboard" onClick={() => setProfileMenuOpen(false)}
                                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-white/5">
                                            <LayoutDashboard size={16} /> Dashboard
                                        </Link>
                                        <Link href="/dashboard/books" onClick={() => setProfileMenuOpen(false)}
                                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-white/5">
                                            <BookOpen size={16} /> Books
                                        </Link>
                                        <Link href="/dashboard/profile" onClick={() => setProfileMenuOpen(false)}
                                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-white/5">
                                            <User size={16} /> Profile
                                        </Link>

                                        <div className="my-2 border-t" style={{ borderColor: 'var(--border)' }} />

                                        <button onClick={handleSignOut} className="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-red-500/10"
                                            style={{ color: 'var(--danger)' }}>
                                            <LogOut size={16} /> Sign Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link href="/auth/login" className="btn-secondary btn-sm">
                                Sign In
                            </Link>
                            <Link href="/auth/signup" className="btn-primary btn-sm flex items-center gap-1.5">
                                <LogIn size={14} /> Get Started
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile hamburger */}
                <button className="md:hidden p-2 rounded-lg transition-colors hover:bg-white/5"
                    onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
                    {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="md:hidden border-t animate-fade-in"
                    style={{
                        borderColor: 'var(--border)',
                        background: 'rgba(13, 21, 38, 0.98)',
                        backdropFilter: 'blur(20px)'
                    }}>
                    <div className="max-w-6xl mx-auto px-6 py-4 space-y-1">
                        {navLinks.map(link => (
                            <Link key={link.label} href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className="block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-white/5"
                                style={{ color: 'var(--text-dim)' }}>
                                {link.label}
                            </Link>
                        ))}
                        <div className="pt-3 mt-3 border-t flex flex-col gap-2" style={{ borderColor: 'var(--border)' }}>
                            {user ? (
                                <div className="flex flex-col gap-2">
                                    <Link href={user.role === 'admin' ? '/admin' : '/dashboard'}
                                        onClick={() => setMenuOpen(false)}
                                        className="btn-primary text-center">Dashboard</Link>
                                    <button onClick={() => { handleSignOut(); setMenuOpen(false); }}
                                        className="btn-secondary text-center" style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                                        Sign Out
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <Link href="/auth/login" className="btn-secondary text-center">Sign In</Link>
                                    <Link href="/auth/signup" className="btn-primary text-center">Get Started</Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    ) : null;
}
