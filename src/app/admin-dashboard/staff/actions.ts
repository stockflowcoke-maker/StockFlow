
"use server";

import { z } from "zod";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js";

type State = {
  success: boolean;
  message: string;
};

const schema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().email('Invalid email address.'),
  role: z.enum(['cashier', 'stock_manager']),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});


export async function createStaffMember(
  values: z.infer<typeof schema>
): Promise<State> {
  const supabase = createServerSupabaseClient();

  const { data: { user: adminUser } } = await supabase.auth.getUser();

  if (!adminUser) {
    return { success: false, message: "Not authenticated as an admin." };
  }

  const parsed = schema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, fullName, role, password } = parsed.data;
  
  // Create the admin client directly inside the function to ensure env vars are loaded.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("Server configuration error: Supabase URL or Service Role Key is missing.");
    return { 
      success: false, 
      message: "Server configuration error: Supabase URL or Service Role Key is missing. Please contact support." 
    };
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  // Step 1: Create the user in Auth using the Admin Client
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password: password,
    email_confirm: true, // Auto-confirm the email for immediate login
  });

  if (authError) {
    console.error("Auth error:", authError);
    return { success: false, message: `Failed to create auth user: ${authError.message}` };
  }

  if (!authData.user) {
    return { success: false, message: "Could not create user in Auth." };
  }
  
  // Step 2: Insert the profile with the manager's ID
  const { error: profileError } = await adminClient
    .from('profiles')
    .insert({
        id: authData.user.id,
        full_name: fullName,
        email: email,
        role: role,
        manager_id: adminUser.id,
        status: 'active' // Staff are active by default
    });
  
  if (profileError) {
    console.error("Profile insert error:", profileError);
    // If profile insert fails, clean up the created auth user
    await adminClient.auth.admin.deleteUser(authData.user.id);
    return { success: false, message: `Failed to create profile: ${profileError.message}` };
  }

  return {
    success: true,
    message: `Staff member created successfully.`,
  };
}
