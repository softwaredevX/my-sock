// Auth layout
export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex">
            {/* Left branding panel */}
            <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #050a18 0%, #0d1526 100%)' }}>
                {/* Ambient orbs */}
                <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
                    style={{ background: 'radial-gradient(circle, #5e60ce, transparent)' }} />
                <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none"
                    style={{ background: 'radial-gradient(circle, #48bfe3, transparent)' }} />

                <div className="relative z-10">
                    <a href="/" className="inline-flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold"
                            style={{ background: 'linear-gradient(135deg, #5e60ce, #7c3aed)' }}>O</div>
                        <span className="font-display text-xl font-bold">
                            Open<span style={{ color: 'var(--accent)' }}>Books</span>
                        </span>
                    </a>
                </div>

                <div className="relative z-10 space-y-8">
                    <div>
                        <h2 className="font-display text-4xl font-bold mb-4 leading-tight">
                            Unlock <span className="gradient-text">Knowledge</span>,<br />
                            Accelerate Growth
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-dim)' }}>
                            Access a curated collection of premium books and resources — free to read, free to download.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { icon: '📚', label: 'Curated Library', value: 'Premium Books' },
                            { icon: '⚡', label: 'Instant Access', value: 'Read & Download' },
                            { icon: '🔒', label: 'Secure', value: 'Your Data is Safe' },
                            { icon: '🌍', label: 'Worldwide', value: 'Available Anywhere' },
                        ].map(item => (
                            <div key={item.label} className="glass rounded-xl p-4">
                                <div className="text-2xl mb-2">{item.icon}</div>
                                <div className="text-xs font-semibold" style={{ color: 'var(--text-accent)' }}>{item.label}</div>
                                <div className="text-xs mt-0.5" style={{ color: 'var(--text-dim)' }}>{item.value}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 text-xs" style={{ color: 'var(--text-dim)' }}>
                    © 2025 OpenBooks. All rights reserved.
                </div>
            </div>

            {/* Right form panel */}
            <div className="flex-1 flex items-center justify-center p-6 lg:p-12"
                style={{ background: 'var(--darker-bg)' }}>
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="flex justify-center mb-8 lg:hidden">
                        <a href="/" className="inline-flex items-center gap-2">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold"
                                style={{ background: 'linear-gradient(135deg, #5e60ce, #7c3aed)' }}>O</div>
                            <span className="font-display text-xl font-bold">
                                Open<span style={{ color: 'var(--accent)' }}>Books</span>
                            </span>
                        </a>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
