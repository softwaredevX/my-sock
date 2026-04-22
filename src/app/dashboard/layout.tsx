import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ensureProfile } from '@/lib/ensure-profile';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) redirect('/auth/login');

    // Auto-creates the profile if it doesn't exist
    const profile = await ensureProfile(supabase, user.id, user.email || '', user.user_metadata?.full_name);

    return (
        <div className="min-h-screen flex flex-col">
            {/* Main content */}
            <main className="flex-1 pt-20 overflow-auto">
                <div className="max-w-6xl mx-auto p-4 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
