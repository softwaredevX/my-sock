import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ fullPage = false }: { fullPage?: boolean }) {
    const content = (
        <div className="flex flex-col items-center justify-center gap-4 animate-fade-in">
            <div className="relative">
                <div className="w-12 h-12 rounded-full border-4 border-white/5 border-t-white/30 animate-spin"
                    style={{ borderColor: 'rgba(94, 96, 206, 0.1)', borderTopColor: 'var(--primary)' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-white/5 animate-pulse" />
                </div>
            </div>
            <p className="text-sm font-medium tracking-wide animate-pulse" style={{ color: 'var(--text-dim)' }}>
                Loading experience...
            </p>
        </div>
    );

    if (fullPage) {
        return (
            <div className="fixed inset-0 z-[100] glass flex items-center justify-center">
                {content}
            </div>
        );
    }

    return <div className="py-20 w-full flex justify-center">{content}</div>;
}
