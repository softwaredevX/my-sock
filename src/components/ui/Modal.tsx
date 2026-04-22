'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg';
}

export default function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
    const maxWidths = { sm: '400px', md: '560px', lg: '720px' };

    useEffect(() => {
        if (open) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    if (!open) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" style={{ maxWidth: maxWidths[size] }}
                onClick={e => e.stopPropagation()}>
                {title && (
                    <div className="flex items-center justify-between p-6 border-b"
                        style={{ borderColor: 'var(--border)' }}>
                        <h2 className="font-display text-lg font-bold">{title}</h2>
                        <button onClick={onClose}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10"
                            style={{ color: 'var(--text-dim)' }}>
                            <X size={16} />
                        </button>
                    </div>
                )}
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}
