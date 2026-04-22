'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, ExternalLink, Loader2, BookOpen } from 'lucide-react';
import type { Book } from '@/types';
import Modal from '@/components/ui/Modal';
import BookForm from '@/components/admin/BookForm';
import { useToast } from '@/components/ui/Toast';

export default function AdminBooksPage() {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState<Book | null>(null);
    const { toast } = useToast();

    async function loadBooks() {
        setLoading(true);
        try {
            const res = await fetch('/api/books');
            const data = await res.json();
            if (data.books) setBooks(data.books);
        } catch {
            toast('Failed to load books', 'error');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadBooks();
    }, []);

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this book?')) return;

        try {
            const res = await fetch(`/api/books/${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast('Book deleted successfully', 'success');
                loadBooks();
            } else {
                throw new Error();
            }
        } catch {
            toast('Failed to delete book', 'error');
        }
    }

    const filteredBooks = books.filter(b =>
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.author?.toLowerCase().includes(search.toLowerCase()) ||
        b.tag.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="font-display text-3xl font-bold mb-2">Manage Books</h1>
                    <p style={{ color: 'var(--text-dim)' }}>Add, edit, or remove books from the library.</p>
                </div>
                <button
                    onClick={() => { setEditingBook(null); setModalOpen(true); }}
                    className="btn-primary py-2.5 px-5"
                >
                    <Plus size={18} />
                    Add New Book
                </button>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="p-4 border-b flex items-center gap-4" style={{ borderColor: 'var(--border)' }}>
                    <div className="input-with-icon flex-1">
                        <Search className="prefix-icon" size={18} />
                        <input
                            type="text"
                            placeholder="Search by title, author, or category..."
                            className="input-field"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="text-xs font-medium px-3 py-1.5 rounded-lg glass" style={{ color: 'var(--text-dim)' }}>
                        {filteredBooks.length} Books
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Title & Author</th>
                                <th>Category</th>
                                <th>Created</th>
                                <th>Status</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <Loader2 size={32} className="animate-spin mx-auto mb-3" style={{ color: 'var(--primary)' }} />
                                        <p style={{ color: 'var(--text-dim)' }}>Loading books...</p>
                                    </td>
                                </tr>
                            ) : filteredBooks.length > 0 ? (
                                filteredBooks.map(book => (
                                    <tr key={book.id}>
                                        <td>
                                            <div className="font-semibold">{book.title}</div>
                                            <div className="text-xs" style={{ color: 'var(--text-dim)' }}>{book.author || 'Unknown Author'}</div>
                                        </td>
                                        <td>
                                            <span className="badge badge-admin">{book.tag}</span>
                                        </td>
                                        <td>
                                            <div className="text-xs" style={{ color: 'var(--text-dim)' }}>
                                                {new Date(book.created_at).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${book.is_active ? 'badge-success' : 'badge-danger'}`}>
                                                {book.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center justify-end gap-2">
                                                <a href={book.url} target="_blank" rel="noopener noreferrer"
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
                                                    style={{ color: 'var(--text-dim)' }}>
                                                    <ExternalLink size={14} />
                                                </a>
                                                <button
                                                    onClick={() => { setEditingBook(book); setModalOpen(true); }}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
                                                    style={{ color: 'var(--secondary)' }}>
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(book.id)}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
                                                    style={{ color: 'var(--danger)' }}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <BookOpen size={40} className="mx-auto mb-3 opacity-10" />
                                        <p style={{ color: 'var(--text-dim)' }}>No books found.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingBook ? 'Edit Book' : 'Add New Book'}
                size="lg"
            >
                <BookForm
                    book={editingBook || {}}
                    onSuccess={() => { setModalOpen(false); loadBooks(); }}
                    onCancel={() => setModalOpen(false)}
                />
            </Modal>
        </div>
    );
}
