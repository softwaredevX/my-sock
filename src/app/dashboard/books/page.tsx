'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import BookCard from '@/components/books/BookCard';
import { Search, Filter, BookOpen, Loader2, ChevronDown } from 'lucide-react';
import type { Book } from '@/types';

export default function BooksPage() {
    const [books, setBooks] = useState<Book[]>([]);
    const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');

    useEffect(() => {
        async function loadBooks() {
            const supabase = createClient();
            const { data } = await supabase
                .from('books')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (data) {
                setBooks(data);
                setFilteredBooks(data);
            }
            setLoading(false);
        }
        loadBooks();
    }, []);

    useEffect(() => {
        let result = books;
        if (search) {
            result = result.filter(b =>
                b.title.toLowerCase().includes(search.toLowerCase()) ||
                b.author?.toLowerCase().includes(search.toLowerCase())
            );
        }
        if (category !== 'All') {
            result = result.filter(b => b.tag === category);
        }
        setFilteredBooks(result);
    }, [search, category, books]);

    const categories = ['All', ...Array.from(new Set(books.map(b => b.tag)))];

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="font-display text-3xl font-bold mb-2">Book Collection</h1>
                    <div className="flex items-center gap-3">
                        <p style={{ color: 'var(--text-dim)' }}>Browse and download from our curated library.</p>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                            style={{ background: 'rgba(94, 96, 206, 0.1)', color: 'var(--primary)', border: '1px solid rgba(94, 96, 206, 0.2)' }}>
                            {books.length} Books
                        </span>
                    </div>
                </div>

                {/* Search & Filter */}
                <div className="flex flex-col sm:flex-row gap-3 w-full md:max-w-xl">
                    <div className="input-with-icon flex-1 ">
                        <Search className="prefix-icon" size={18} />
                        <input
                            type="text"
                            placeholder="Search books..."
                            className="input-field"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="input-with-icon flex-1">
                        <Filter className="prefix-icon" size={18} />
                        <select
                            className="input-field pr-icon appearance-none cursor-pointer"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <ChevronDown className="suffix-icon pointer-events-none" size={16} />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <Loader2 size={40} className="animate-spin" style={{ color: 'var(--primary)' }} />
                    <p style={{ color: 'var(--text-dim)' }}>Loading our collection...</p>
                </div>
            ) : filteredBooks.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredBooks.map((book, i) => (
                        <BookCard key={book.id} book={book} isLoggedIn={true} index={i} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-24 glass rounded-2xl">
                    <BookOpen size={48} className="mx-auto mb-4 opacity-10" />
                    <p style={{ color: 'var(--text-dim)' }}>No books found matching your criteria.</p>
                    <button onClick={() => { setSearch(''); setCategory('All'); }} className="btn-secondary btn-sm mt-4">
                        Clear Filters
                    </button>
                </div>
            )}
        </div>
    );
}
