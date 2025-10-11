
"use server";

import { z } from "zod";

type State = {
  success: boolean;
  message: string;
};

// This schema is simplified as the password fields are removed from the client-side form.
const formSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().email('Invalid email address.'),
  role: z.enum(['cashier', 'stock_manager']),
});


export async function createStaffMember(
  values: z.infer<typeof formSchema>
): Promise<State> {
  // This feature is currently disabled.
  // The logic for a secure invitation flow would be implemented here in the future.
  return {
    success: false,
    message: "Creating new staff members is temporarily disabled. This feature is coming soon.",
  };
}
