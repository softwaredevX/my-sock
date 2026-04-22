import { createClient } from '@/lib/supabase/server';
import { ensureProfile } from '@/lib/ensure-profile';
import BookCard from '@/components/books/BookCard';
import { BookOpen, Users, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
    const supabase = await createClient();
    const [{ data: books }, { data: { user } }] = await Promise.all([
        supabase.from('books').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(4),
        supabase.auth.getUser(),
    ]);

    if (!user) return redirect('/auth/login');

    const profile = await ensureProfile(supabase, user.id, user.email || '', user.user_metadata?.full_name);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="font-display text-3xl font-bold mb-2">
                    Welcome back, <span className="gradient-text">{profile?.full_name?.split(' ')[0] || 'Reader'}</span>!
                </h1>
                <p style={{ color: 'var(--text-dim)' }}>Access your psychology learning resources.</p>
            </div>

            {/* Recent Books */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold">My Books</h2>
                    <Link href="/dashboard/books" className="text-sm font-medium flex items-center gap-1 transition-colors hover:text-white"
                        style={{ color: 'var(--text-accent)' }}>
                        View All <ChevronRight size={16} />
                    </Link>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {books?.map((book, i) => (
                        <BookCard key={book.id} book={book} isLoggedIn={true} index={i} />
                    ))}

                    {(!books || books.length === 0) && (
                        <div className="col-span-full py-12 text-center glass rounded-2xl">
                            <BookOpen size={40} className="mx-auto mb-3 opacity-20" />
                            <p style={{ color: 'var(--text-dim)' }}>No books found in your collection.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
