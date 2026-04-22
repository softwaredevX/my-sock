'use client';

import { useEffect } from 'react';
import { RefreshCcw, AlertTriangle, Home } from 'lucide-react';
import Link from 'next/link';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('Global error boundary caught:', error);
    }, [error]);

    return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-danger/10 flex items-center justify-center mb-6 border border-danger/20">
                <AlertTriangle size={32} className="text-danger" />
            </div>

            <h1 className="font-display text-2xl font-bold mb-3">Something went wrong</h1>
            <p className="max-w-md mb-8" style={{ color: 'var(--text-dim)' }}>
                We encountered an unexpected error. Please try again or return to the home page if the problem persists.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
                <button
                    onClick={() => reset()}
                    className="btn-primary py-3 px-8 flex items-center justify-center gap-2"
                >
                    <RefreshCcw size={18} />
                    Try Again
                </button>

                <Link
                    href="/"
                    className="btn-secondary py-3 px-8 flex items-center justify-center gap-2"
                >
                    <Home size={18} />
                    Back to Home
                </Link>
            </div>

            {process.env.NODE_ENV === 'development' && (
                <div className="mt-12 p-4 rounded-xl bg-white/5 border border-white/10 text-left overflow-auto max-w-2xl w-full">
                    <p className="font-mono text-xs text-danger mb-2">Error: {error.message}</p>
                    <p className="font-mono text-[10px]" style={{ color: 'var(--text-dim)' }}>Digest: {error.digest}</p>
                </div>
            )}
        </div>
    );
}
