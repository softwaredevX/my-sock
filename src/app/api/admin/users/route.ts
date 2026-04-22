import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/server';

async function requireAdmin() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized', status: 401, supabase };

    const adminClient = createAdminClient();
    const { data: profile } = await adminClient
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

    if (profile?.role !== 'admin') return { error: 'Forbidden', status: 403, supabase };
    return { user, supabase, error: null, status: 200 };
}

export async function GET() {
    const { error, status } = await requireAdmin();
    if (error) return NextResponse.json({ error }, { status });

    const adminClient = createAdminClient();
    const { data, error: dbError } = await adminClient
        .from('profiles')
        .select('id, email, full_name, role, is_active, created_at')
        .order('created_at', { ascending: false });

    if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });
    return NextResponse.json({ users: data });
}

export async function PATCH(request: NextRequest) {
    const { error, status } = await requireAdmin();
    if (error) return NextResponse.json({ error }, { status });

    const { userId, role, is_active } = await request.json();
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    // Use admin client to bypass RLS for cross-user updates
    const adminClient = createAdminClient();
    const updates: Record<string, unknown> = {};
    if (role !== undefined) updates.role = role;
    if (is_active !== undefined) updates.is_active = is_active;

    const { data, error: dbError } = await adminClient
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

    if (dbError) return NextResponse.json({ error: dbError.message }, { status: 500 });
    return NextResponse.json({ user: data });
}

export async function DELETE(request: NextRequest) {
    const { error, status } = await requireAdmin();
    if (error) return NextResponse.json({ error }, { status });

    const { userId } = await request.json();
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const adminClient = createAdminClient();

    // 1. Delete from profiles (automatically handled if there's no FK restriction, 
    // but better to be explicit or rely on auth.users delete cascade if set up)
    // In Supabase, usually profiles has a FK to auth.users with ON DELETE CASCADE.
    // If not, we delete profile first.
    await adminClient.from('profiles').delete().eq('id', userId);

    // 2. Delete from auth.users (This is the definitive deletion)
    const { error: authError } = await adminClient.auth.admin.deleteUser(userId);

    if (authError) return NextResponse.json({ error: authError.message }, { status: 500 });

    return NextResponse.json({ message: 'User deleted successfully' });
}
