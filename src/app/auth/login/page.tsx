'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock, LogIn, Loader2 } from 'lucide-react';
import { login } from '@/app/actions/auth';

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        const result = await login(formData);
        if (result?.error) {
            setError(result.error);
            setLoading(false);
        }
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-8">
                <h1 className="font-display text-3xl font-bold mb-2">Welcome back</h1>
                <p style={{ color: 'var(--text-dim)' }}>Sign in to access your library</p>
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-xl animate-fade-in"
                    style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: 'var(--danger)' }}>
                    <span className="text-sm font-medium">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>
                        Email address
                    </label>
                    <div className="input-with-icon">
                        <Mail className="prefix-icon" size={20} />
                        <input
                            name="email"
                            type="email"
                            required
                            placeholder="you@example.com"
                            className="input-field"
                            autoComplete="email"
                        />
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium" style={{ color: 'var(--text-dim)' }}>Password</label>
                    </div>
                    <div className="input-with-icon">
                        <Lock className="prefix-icon" size={20} />
                        <input
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="••••••••"
                            className="input-field pr-icon"
                            autoComplete="current-password"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                            className="suffix-icon hover:text-white transition-colors">
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                    {loading ? (
                        <><Loader2 size={16} className="animate-spin" /> Signing in...</>
                    ) : (
                        <><LogIn size={16} /> Sign In</>
                    )}
                </button>
            </form>

            <div className="mt-6 text-center">
                <p style={{ color: 'var(--text-dim)' }} className="text-sm">
                    Don't have an account?{' '}
                    <Link href="/auth/signup" className="font-semibold transition-colors"
                        style={{ color: 'var(--text-accent)' }}>
                        Create one free
                    </Link>
                </p>
            </div>

            <div className="mt-8 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
                <Link href="/" className="flex items-center justify-center gap-2 text-sm transition-colors"
                    style={{ color: 'var(--text-dim)' }}>
                    ← Back to home
                </Link>
            </div>
        </div>
    );
}
