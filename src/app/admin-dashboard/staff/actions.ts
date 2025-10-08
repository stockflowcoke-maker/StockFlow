
"use server";

import { z } from "zod";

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
  // This feature is currently disabled due to a persistent issue.
  // Returning a clear error message to the user.
  return {
    success: false,
    message: "Creating new staff members is temporarily disabled. Please try again later.",
  };
}
