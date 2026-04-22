import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';

export async function GET() {
    const supabase = await createClient();
    const adminSupabase = createAdminClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await adminSupabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

    if (profile?.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weekFilter = oneWeekAgo.toISOString();

    const [
        { count: totalBooks },
        { count: totalUsers },
        { count: totalMessages },
        { count: totalSubscribers },
        { count: newUsersThisWeek },
        { count: newBooksThisWeek },
    ] = await Promise.all([
        supabase.from('books').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
        supabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekFilter),
        supabase.from('books').select('*', { count: 'exact', head: true }).gte('created_at', weekFilter),
    ]);

    return NextResponse.json({
        totalBooks: totalBooks || 0,
        totalUsers: totalUsers || 0,
        totalMessages: totalMessages || 0,
        totalSubscribers: totalSubscribers || 0,
        newUsersThisWeek: newUsersThisWeek || 0,
        newBooksThisWeek: newBooksThisWeek || 0,
    });
}
