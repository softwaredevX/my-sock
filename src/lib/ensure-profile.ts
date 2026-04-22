import { createAdminClient } from '@/lib/supabase/server';

/**
 * Ensures a profile row exists for the given user.
 * If the profile doesn't exist, it creates one using the admin client (bypasses RLS).
 * Returns the profile data.
 */
export async function ensureProfile(
    supabase: any,
    userId: string,
    email: string,
    fullName?: string
) {
    // Use admin client for the initial check to bypass RLS and avoid accidental resets
    const adminClient = createAdminClient();

    const { data: profile } = await adminClient
        .from('profiles')
        .select('id, email, full_name, role, is_active, bio, avatar_url, created_at')
        .eq('id', userId)
        .maybeSingle();

    if (profile) return profile;

    // Profile doesn't exist — create it
    const newProfile = {
        id: userId,
        email: email,
        full_name: fullName || '',
        role: 'user' as const,
        is_active: true,
    };

    const { data: created } = await adminClient
        .from('profiles')
        .insert(newProfile)
        .select('id, email, full_name, role, is_active, bio, avatar_url, created_at')
        .maybeSingle();

    return created || newProfile;
}
