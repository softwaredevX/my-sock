import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export default async function proxy(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    // Refresh session
    const { data: { user } } = await supabase.auth.getUser();

    const path = request.nextUrl.pathname;

    // Protect /dashboard/* — any authenticated user
    if (path.startsWith('/dashboard')) {
        if (!user) {
            const url = request.nextUrl.clone();
            url.pathname = '/auth/login';
            url.searchParams.set('redirect', path);
            return NextResponse.redirect(url);
        }
    }

    // Protect /admin/* — only admin role
    if (path.startsWith('/admin')) {
        if (!user) {
            const url = request.nextUrl.clone();
            url.pathname = '/auth/login';
            url.searchParams.set('redirect', path);
            return NextResponse.redirect(url);
        }

        // Use service role (admin) client to check role — bypasses RLS delays
        const adminSupabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!,
            { cookies: { getAll: () => [] } } // Bypass enforcement, service role doesn't use cookies
        );

        console.log(`[Proxy] Checking admin role for ${user.email} (${user.id}) via Service Role`);
        const { data: profile } = await adminSupabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle();

        console.log(`[Proxy] Profile role found: ${profile?.role}`);

        if (!profile || profile.role !== 'admin') {
            console.log(`[Proxy] FORBIDDEN: Redirecting to /dashboard - Role is ${profile?.role || 'null'}`);
            const url = request.nextUrl.clone();
            url.pathname = '/dashboard';
            return NextResponse.redirect(url);
        }
        console.log(`[Proxy] GRANTED: Proceeding to /admin`);
    }

    // Redirect logged-in users away from auth pages
    if (path.startsWith('/auth') && user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle();

        const url = request.nextUrl.clone();
        url.pathname = profile?.role === 'admin' ? '/admin' : '/dashboard';
        return NextResponse.redirect(url);
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        '/dashboard/:path*',
        '/admin/:path*',
        '/auth/:path*',
    ],
};
