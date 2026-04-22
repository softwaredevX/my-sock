import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function getAdminClient() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized', supabase };

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

    if (profile?.role !== 'admin') return { error: 'Forbidden', supabase };
    return { user, supabase, error: null };
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { error, supabase } = await getAdminClient();
    if (error) return NextResponse.json({ error }, { status: error === 'Unauthorized' ? 401 : 403 });

    const body = await request.json();
    const { title, author, description, tag, url, file_id, cover_url, is_active } = body;

    const { data, error: dbError } = await supabase
        .from('books')
        .update({ title, author, description, tag, url, file_id, cover_url, is_active })
        .eq('id', id)
        .select()
        .single();

    if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });
    return NextResponse.json({ book: data });
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { error, supabase } = await getAdminClient();
    if (error) return NextResponse.json({ error }, { status: error === 'Unauthorized' ? 401 : 403 });

    const { error: dbError } = await supabase
        .from('books')
        .delete()
        .eq('id', id);

    if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });
    return NextResponse.json({ success: true });
}
