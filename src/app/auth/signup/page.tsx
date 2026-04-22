'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock, User, UserPlus, Loader2 } from 'lucide-react';
import { signup } from '@/app/actions/auth';

export default function SignupPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const passwordRequirements = [
        { label: 'At least 6 characters', test: (p: string) => p.length >= 6 },
        { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
        { label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
        { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
        { label: 'One special character', test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
    ];

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');

        // Client-side checks
        const email = (e.currentTarget.elements.namedItem('email') as HTMLInputElement).value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        const isPasswordValid = passwordRequirements.every(req => req.test(password));
        if (!isPasswordValid) {
            setError('Please meet all password requirements.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        const formData = new FormData(e.currentTarget);

        const result = await signup(formData);
        if (result?.error) {
            setError(result.error);
            setLoading(false);
        }
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-8">
                <h1 className="font-display text-3xl font-bold mb-2">Create account</h1>
                <p style={{ color: 'var(--text-dim)' }}>Join and start exploring the library</p>
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-xl animate-fade-in"
                    style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: 'var(--danger)' }}>
                    <span className="text-sm">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>
                        Full name
                    </label>
                    <div className="input-with-icon">
                        <User className="prefix-icon" size={20} />
                        <input
                            name="full_name"
                            type="text"
                            required
                            placeholder="John Doe"
                            className="input-field"
                            autoComplete="name"
                        />
                    </div>
                </div>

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
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>
                        Password
                    </label>
                    <div className="input-with-icon">
                        <Lock className="prefix-icon" size={20} />
                        <input
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="Create password"
                            className="input-field pr-icon"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                            className="suffix-icon hover:text-white transition-colors">
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    {/* Password Requirements Checklist */}
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 p-3 rounded-xl glass border" style={{ borderColor: 'var(--border)' }}>
                        {passwordRequirements.map((req, i) => {
                            const isMet = req.test(password);
                            return (
                                <div key={i} className="flex items-center gap-2 text-[11px] transition-colors"
                                    style={{ color: isMet ? 'var(--text-accent)' : 'var(--text-dim)' }}>
                                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border ${isMet ? 'bg-primary/20 border-primary' : 'border-neutral-700'}`}>
                                        {isMet && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                                    </div>
                                    <span>{req.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>
                        Confirm password
                    </label>
                    <div className="input-with-icon">
                        <Lock className="prefix-icon" size={20} />
                        <input
                            name="confirmPassword"
                            type={showPassword ? 'text' : 'password'}
                            required
                            placeholder="Confirm password"
                            className="input-field"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                    {loading ? (
                        <><Loader2 size={16} className="animate-spin" /> Creating account...</>
                    ) : (
                        <><UserPlus size={16} /> Create Account</>
                    )}
                </button>
            </form>

            <div className="mt-6 text-center">
                <p style={{ color: 'var(--text-dim)' }} className="text-sm">
                    Already have an account?{' '}
                    <Link href="/auth/login" className="font-semibold transition-colors"
                        style={{ color: 'var(--text-accent)' }}>
                        Sign in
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
