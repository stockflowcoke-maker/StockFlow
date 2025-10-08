
"use server";

import { z } from "zod";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js";

type State = {
  success: boolean;
  message: string;
};

// This schema is used on the server, so it includes the password fields.
const formSchema = z.object({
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
  values: z.infer<typeof formSchema>
): Promise<State> {
  const supabase = createServerSupabaseClient();

  // 1. Get the currently logged-in admin user.
  const { data: { user: adminUser } } = await supabase.auth.getUser();

  if (!adminUser) {
    return { success: false, message: "Not authenticated as an admin." };
  }

  // 2. Validate the incoming form data.
  const parsed = formSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, fullName, role, password } = parsed.data;
  
  // 3. Create a temporary Supabase Admin Client.
  // This is the key step. This client uses the service_role key and has elevated privileges.
  // It MUST be created and used only within this secure server-side function.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("Server configuration error: Supabase URL or Service Role Key is missing.");
    return { 
      success: false, 
      message: "Server configuration error. Please contact support." 
    };
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  // 4. Create the new user in Supabase Auth.
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password: password,
    email_confirm: true, // Auto-confirm email for immediate access.
    user_metadata: {
        full_name: fullName,
    }
  });

  if (authError) {
    console.error("Auth error creating staff member:", authError);
    // Provide a more user-friendly error message
    if (authError.message.includes('duplicate key value')) {
      return { success: false, message: `A user with the email ${email} already exists.` };
    }
    return { success: false, message: `Failed to create user: ${authError.message}` };
  }

  if (!authData.user) {
    return { success: false, message: "Could not create user in authentication system." };
  }
  
  // 5. Create the corresponding profile in the 'profiles' table.
  const { error: profileError } = await adminClient
    .from('profiles')
    .insert({
        id: authData.user.id,
        full_name: fullName,
        email: email,
        role: role,
        manager_id: adminUser.id, // Link this staff to the logged-in admin.
        status: 'active'
    });
  
  if (profileError) {
    console.error("Profile creation error:", profileError);
    // If creating the profile fails, we must delete the auth user to prevent orphaned users.
    await adminClient.auth.admin.deleteUser(authData.user.id);
    return { success: false, message: `Failed to create user profile: ${profileError.message}` };
  }

  // 6. Success!
  return {
    success: true,
    message: `Staff member ${fullName} created successfully.`,
  };
}
