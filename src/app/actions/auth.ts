'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient, createAdminClient } from '@/lib/supabase/server';

export async function login(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
        return { error: 'Email and password are required.' };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
        return { error: error.message };
    }

    // Get user and ensure profile exists
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
        const adminSupabase = createAdminClient();

        // Use admin client to check for existence and role to bypass RLS delays
        const { data: profile } = await adminSupabase
            .from('profiles')
            .select('role, full_name')
            .eq('id', user.id)
            .maybeSingle();

        // If profile doesn't exist (trigger may have failed), create it now
        if (!profile) {
            await adminSupabase.from('profiles').insert({
                id: user.id,
                email: user.email || email,
                full_name: user.user_metadata?.full_name || '',
                role: 'user',
            });
        } else {
            // Sync metadata role and name if they differ (ensures header remains accurate)
            await adminSupabase.auth.admin.updateUserById(user.id, {
                user_metadata: {
                    role: profile.role,
                    full_name: profile.full_name || user.user_metadata?.full_name
                }
            });
        }

        revalidatePath('/', 'layout');
        redirect('/');
    }

    revalidatePath('/', 'layout');
    redirect('/');
}

export async function signup(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const full_name = formData.get('full_name') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (!email || !password || !full_name) {
        return { error: 'All fields are required.' };
    }

    if (password !== confirmPassword) {
        return { error: 'Passwords do not match.' };
    }

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { error: 'Please enter a valid email address.' };
    }

    // Password validation regex: 6+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{6,}$/;
    if (!passwordRegex.test(password)) {
        return { error: 'Password must be at least 6 characters and include one uppercase letter, one lowercase letter, one number, and one special character.' };
    }

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: { full_name },
        },
    });

    if (error) {
        return { error: error.message };
    }

    // Explicitly create the profile row using admin client (bypasses RLS)
    // This ensures the profile exists even if the database trigger fails
    if (data.user) {
        const adminSupabase = createAdminClient();

        // Use insert instead of upsert to be safe — avoid overwriting existing roles if it somehow existed
        await adminSupabase.from('profiles').insert({
            id: data.user.id,
            email: email,
            full_name: full_name,
            role: 'user',
        });
    }

    revalidatePath('/', 'layout');
    redirect('/');
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath('/', 'layout');
    redirect('/auth/login');
}

export async function updateProfile(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const full_name = formData.get('full_name') as string;
    const bio = formData.get('bio') as string;

    const { error } = await supabase
        .from('profiles')
        .update({ full_name, bio })
        .eq('id', user.id);

    if (error) {
        console.error('Profile update error:', error.message);
        return;
    }
    revalidatePath('/dashboard/profile');
}
