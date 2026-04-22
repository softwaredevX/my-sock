'use client';

import { useState } from 'react';
import { Save, Loader2, X } from 'lucide-react';
import type { Book } from '@/types';
import { useToast } from '@/components/ui/Toast';

interface Props {
    book?: Partial<Book>;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function BookForm({ book, onSuccess, onCancel }: Props) {
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);

        const formData = Object.fromEntries(new FormData(e.currentTarget));
        const isEdit = !!book?.id;
        const url = isEdit ? `/api/books/${book.id}` : '/api/books';
        const method = isEdit ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to save book');

            toast(isEdit ? 'Book updated successfully' : 'Book added successfully', 'success');
            onSuccess();
        } catch (err: unknown) {
            toast(err instanceof Error ? err.message : 'Something went wrong', 'error');
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Book Title</label>
                    <input name="title" required defaultValue={book?.title} className="input-field" placeholder="e.g. Atomic Habits" />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Author</label>
                    <input name="author" defaultValue={book?.author} className="input-field" placeholder="e.g. James Clear" />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Category / Tag</label>
                    <input name="tag" required defaultValue={book?.tag || 'General'} className="input-field" placeholder="e.g. Business" />
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Description</label>
                    <textarea name="description" rows={3} defaultValue={book?.description} className="input-field resize-none" placeholder="Brief summary of the book..." />
                </div>

                <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Google Drive URL (View)</label>
                    <input name="url" required type="url" defaultValue={book?.url} className="input-field" placeholder="https://drive.google.com/file/d/..." />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Google Drive File ID</label>
                    <input name="file_id" required defaultValue={book?.file_id} className="input-field" placeholder="The ID from the URL" />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-dim)' }}>Cover URL (Optional)</label>
                    <input name="cover_url" type="url" defaultValue={book?.cover_url} className="input-field" placeholder="https://..." />
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onCancel} className="btn-secondary">
                    Cancel
                </button>
                <button type="submit" disabled={loading} className="btn-primary min-w-[120px]">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    {loading ? 'Saving...' : 'Save Book'}
                </button>
            </div>
        </form>
    );
}
