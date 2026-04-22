'use client';

import Link from 'next/link';
import { Lock, ExternalLink, Download, BookOpen } from 'lucide-react';
import type { Book } from '@/types';

interface Props {
    book: Book;
    isLoggedIn?: boolean;
    requireAuth?: boolean;
    adminActions?: React.ReactNode;
    index?: number;
}

export default function BookCard({ book, isLoggedIn = false, requireAuth = false, adminActions, index = 0 }: Props) {
    const locked = requireAuth && !isLoggedIn;

    return (
        <div
            className="group glass-card overflow-hidden flex flex-col card-hover animate-fade-in"
            style={{ animationDelay: `${index * 0.07}s` }}
        >
            {/* Cover */}
            <div className="relative h-44 overflow-hidden flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, rgba(94,96,206,0.15), rgba(72,191,227,0.1))' }}>
                {!locked ? (
                    <img
                        src={`https://drive.google.com/thumbnail?id=${book.file_id}&sz=w400`}
                        alt={`Cover of ${book.title}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                ) : null}

                {/* Locked overlay */}
                {locked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                        <BookOpen size={40} style={{ color: 'var(--text-dim)', opacity: 0.4 }} />
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center"
                                style={{ background: 'rgba(255,158,0,0.15)', border: '1px solid rgba(255,158,0,0.3)' }}>
                                <Lock size={14} style={{ color: '#ff9e00' }} />
                            </div>
                            <span className="text-xs" style={{ color: 'var(--text-dim)' }}>Sign in to access</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="p-5 flex flex-col flex-1">
                <span className="inline-block text-xs px-2.5 py-1 rounded-full mb-3 w-fit font-medium"
                    style={{ background: 'rgba(94,96,206,0.15)', color: 'var(--text-accent)', border: '1px solid rgba(94,96,206,0.2)' }}>
                    {book.tag}
                </span>

                <h3 className="font-display font-semibold text-base leading-snug mb-2 flex-1">
                    {book.title}
                </h3>

                {book.author && (
                    <p className="text-xs mb-4" style={{ color: 'var(--text-dim)' }}>by {book.author}</p>
                )}

                {book.description && (
                    <p className="text-xs mb-4 line-clamp-2" style={{ color: 'var(--text-dim)', lineHeight: 1.6 }}>
                        {book.description}
                    </p>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-auto">
                    {!locked ? (
                        <>
                            <a href={book.url} target="_blank" rel="noopener noreferrer"
                                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90 hover:-translate-y-0.5"
                                style={{ background: 'var(--primary)', color: '#fff' }}>
                                <ExternalLink size={13} /> Read
                            </a>
                            <a href={book.file_id.includes('_') ? book.url : `https://drive.google.com/uc?export=download&id=${book.file_id}`}
                                target="_blank" rel="noopener noreferrer"
                                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all hover:-translate-y-0.5"
                                style={{ border: '1px solid var(--secondary)', color: 'var(--secondary)' }}
                                onMouseEnter={e => {
                                    (e.currentTarget as HTMLAnchorElement).style.background = 'var(--secondary)';
                                    (e.currentTarget as HTMLAnchorElement).style.color = '#fff';
                                }}
                                onMouseLeave={e => {
                                    (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
                                    (e.currentTarget as HTMLAnchorElement).style.color = 'var(--secondary)';
                                }}>
                                <Download size={13} /> Save
                            </a>
                        </>
                    ) : (
                        <Link href="/auth/signup"
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
                            style={{ background: 'rgba(94,96,206,0.1)', color: 'var(--text-accent)', border: '1px solid rgba(94,96,206,0.2)' }}>
                            <Lock size={12} /> Sign in to Access
                        </Link>
                    )}
                </div>

                {adminActions && (
                    <div className="mt-3 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                        {adminActions}
                    </div>
                )}
            </div>
        </div>
    );
}
