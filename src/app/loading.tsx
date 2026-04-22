'use client';

import { Loader2 } from 'lucide-react';

export default function Loading() {
    return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="relative">
                <div className="w-12 h-12 rounded-full border-2 border-primary/20 animate-pulse"></div>
                <Loader2 className="absolute inset-0 w-12 h-12 animate-spin text-primary" />
            </div>
            <p className="text-sm font-medium animate-pulse" style={{ color: 'var(--text-dim)' }}>
                Loading experience...
            </p>
        </div>
    );
}
