import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load env from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey || supabaseServiceKey === 'your-service-role-key') {
    console.error('❌ Error: Supabase credentials missing in .env.local');
    console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function createUser(email: string, pass: string, name: string, role: 'user' | 'admin' = 'user') {
    console.log(`\n🚀 Attempting to create ${role}: ${email}...`);

    const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: pass,
        email_confirm: true,
        user_metadata: { full_name: name }
    });

    if (error) {
        console.error(`❌ Signup failed: ${error.message}`);
        if (error.message.includes('already registered')) {
            console.log('ℹ️ User already exists. Attempting to promote to admin if needed...');
        } else {
            return;
        }
    }

    const userId = data.user?.id;
    if (!userId) {
        // If user exists, we might need to find the ID
        const { data: users } = await supabase.auth.admin.listUsers();
        const existing = users.users.find(u => u.email === email);
        if (existing) {
            // promote existing
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ role })
                .eq('id', existing.id);

            if (updateError) console.error(`❌ Role update failed: ${updateError.message}`);
            else console.log(`✅ ${email} successfully promoted to ${role}!`);
            return;
        }
        return;
    }

    console.log(`✅ Auth user created: ${userId}`);

    // The database trigger should handle profile creation, 
    // but let's force the role update just in case.
    const { error: profileError } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', userId);

    if (profileError) {
        console.error(`⚠️ Profile sync warning: ${profileError.message}`);
        console.log('This is normal if you haven\'t run the SQL schema yet.');
    } else {
        console.log(`✅ Profile updated to role: ${role}`);
    }

    console.log(`\n🎉 Success! You can now login at http://localhost:3000/auth/login`);
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Password: ${pass}\n`);
}

// Create a default test admin
createUser('admin@openbooks.com', 'Admin123!', 'OpenBooks Admin', 'admin');
