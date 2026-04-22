'use client';

import { useState } from 'react';
import { Send, Loader2, CheckCircle } from 'lucide-react';

export default function NewsletterForm() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError('');

        const email = (e.currentTarget.elements.namedItem('email') as HTMLInputElement).value;

        try {
            const res = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Subscription failed');
            setSuccess(true);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--success)' }}>
                <CheckCircle size={16} />
                <span>You're subscribed! Thanks for joining.</span>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex gap-2">
            <input
                name="email"
                type="email"
                required
                placeholder="your@email.com"
                className="input-field text-sm py-2.5"
                style={{ flex: 1 }}
            />
            <button type="submit" disabled={loading}
                className="btn-primary btn-sm px-4 shrink-0 flex items-center gap-1.5">
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {loading ? '' : 'Join'}
            </button>
            {error && <p className="text-xs mt-1" style={{ color: 'var(--danger)' }}>{error}</p>}
        </form>
    );
}