'use client';

import { useState } from 'react';
import { Send, Loader2, CheckCircle } from 'lucide-react';

export default function ContactForm() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = Object.fromEntries(new FormData(e.currentTarget));

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to send message');
            setSuccess(true);
            (e.target as HTMLFormElement).reset();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="glass rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-4 animate-scale-in">
                <div className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.3)' }}>
                    <CheckCircle size={32} style={{ color: 'var(--success)' }} />
                </div>
                <h3 className="font-display text-xl font-bold">Message sent!</h3>
                <p style={{ color: 'var(--text-dim)' }} className="text-sm">
                    Thanks for reaching out. We'll get back to you within 24 hours.
                </p>
                <button onClick={() => setSuccess(false)} className="btn-secondary btn-sm mt-2">
                    Send another
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>
                        Your name
                    </label>
                    <input name="name" type="text" required placeholder="John Doe" className="input-field" />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>
                        Email address
                    </label>
                    <input name="email" type="email" required placeholder="you@example.com" className="input-field" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>
                    Message
                </label>
                <textarea
                    name="message"
                    required
                    rows={5}
                    placeholder="How can we help you?"
                    className="input-field resize-none"
                />
            </div>

            {error && (
                <p className="text-sm" style={{ color: 'var(--danger)' }}>{error}</p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? (
                    <><Loader2 size={16} className="animate-spin" /> Sending...</>
                ) : (
                    <><Send size={16} /> Send Message</>
                )}
            </button>
        </form>
    );
}
