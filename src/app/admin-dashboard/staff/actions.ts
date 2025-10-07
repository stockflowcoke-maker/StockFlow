
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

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
  const supabase = createClient();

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

  // We need to use the service role key to create users without email confirmation
  // This would typically be done in a secure environment (like an edge function)
  // For this example, we assume the server-side client has the necessary privileges.

  // Create the user in Auth
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password: password,
    email_confirm: true, // Auto-confirm the email for immediate login
    user_metadata: {
        full_name: fullName,
        role: role,
        manager_id: adminUser.id,
    }
  });

  if (authError) {
    console.error("Auth error:", authError);
    return { success: false, message: authError.message };
  }

  if (!authData.user) {
    return { success: false, message: "Could not create user in Auth." };
  }

  // The 'handle_new_user' trigger will create the profile,
  // so we just need to update it with the manager_id and correct role/status.
  const { error: profileError } = await supabase
    .from('profiles')
    .update({
        role: role,
        manager_id: adminUser.id,
        status: 'active' // Staff are active by default
    })
    .eq('id', authData.user.id);
  
  if (profileError) {
    console.error("Profile update error:", profileError);
    // Optional: attempt to clean up the created auth user
    await supabase.auth.admin.deleteUser(authData.user.id);
    return { success: false, message: `Failed to update profile: ${profileError.message}` };
  }

  return {
    success: true,
    message: `Staff member created successfully.`,
  };
}
