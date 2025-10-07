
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
});

// A simple function to generate a random password
const generateTemporaryPassword = () => {
    return Math.random().toString(36).slice(-8);
}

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

  const { email, fullName, role } = parsed.data;
  const temporaryPassword = generateTemporaryPassword();

  // We need to use the service role key to create users without email confirmation
  // This would typically be done in a secure environment (like an edge function)
  // For this example, we assume the server-side client has the necessary privileges.

  // Create the user in Auth
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password: temporaryPassword,
    email_confirm: true, // Auto-confirm the email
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

  // The 'handle_new_user' trigger should create the profile,
  // but we need to ensure the manager_id and role are set correctly.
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

  // TODO: In a real app, you would email this password to the user.
  // For now, we'll just return a success message.
  console.log(`Staff created. Email: ${email}, Temp Password: ${temporaryPassword}`);

  return {
    success: true,
    message: `Staff member created successfully. Their temporary password is: ${temporaryPassword}`,
  };
}
