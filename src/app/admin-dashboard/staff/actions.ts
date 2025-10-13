
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";

type State = {
  success: boolean;
  message: string;
};

// This schema is for the invitation form
const formSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().email('Invalid email address.'),
  role: z.enum(['staff', 'cashier', 'stock_manager']),
});

export async function createStaffInvitation(
  values: z.infer<typeof formSchema>
): Promise<State> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Not authenticated as an admin." };
  }
  
  // Use the admin client to check if the email already exists
  const { data: existingUser, error: lookupError } = await adminClient.from('users').select('id').eq('email', values.email).single();

  if (existingUser) {
      return { success: false, message: "A user with this email already exists in the system." };
  }
  if (lookupError && lookupError.code !== 'PGRST116') { // PGRST116 is 'No rows found', which is good
    return { success: false, message: `Error checking existing users: ${lookupError.message}` };
  }

  // Generate an invitation link that will pre-fill user data
  const { data, error } = await adminClient.auth.admin.generateLink({
    type: 'invite',
    email: values.email,
    options: {
      data: {
        full_name: values.fullName,
        role: values.role,
        status: 'active', // Staff are active by default upon accepting invite
        manager_id: user.id
      }
    }
  });

  if (error) {
    return {
      success: false,
      message: `Failed to create invitation link: ${error.message}`,
    };
  }

  // In a real application, you would email this link to the user.
  // For now, we will return it in the success message for testing.
  console.log('Invitation Link:', data.properties.action_link);
  
  return {
    success: true,
    message: `Invitation sent successfully to ${values.email}. For testing, the link is in the server console.`,
  };
}
