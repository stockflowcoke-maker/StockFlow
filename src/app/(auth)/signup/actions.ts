
"use server";
import { z } from "zod";
import { cookies } from "next/headers";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { adminClient } from "@/lib/supabase/admin";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
  fullName: z.string().min(1, { message: "Full name is required." }),
  businessName: z.string().min(1, { message: "Business name is required." }),
  phoneNumber: z.string().min(1, { message: "Phone number is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

export async function signupAction(
  prevState: State,
  formData: FormData
): Promise<State> {

  // 1. Validate form data
  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const errorMessage = parsed.error.errors.map(e => e.message).join(', ');
    return { status: "error", message: errorMessage };
  }
  
  const { email, password, fullName, businessName, phoneNumber } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // 2. Check if this is the first user
  // We use the admin client here for a system-level check that bypasses RLS.
  const { data: users, error: userCountError } = await adminClient.from("profiles").select("id", { count: 'exact', head: true });

  if (userCountError) {
    console.error("Error counting users:", userCountError);
    return { status: 'error', message: 'A server error occurred. Please try again later.' };
  }

  const isFirstUser = (users?.length || 0) === 0;

  // 3. Determine user role and status
  const role = isFirstUser ? 'super_admin' : 'admin';
  const status = isFirstUser ? 'active' : 'pending';

  // 4. Perform the signup with the determined role and status in metadata
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        business_name: businessName,
        phone_number: phoneNumber,
        role: role,
        status: status,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    }
  });

  if (signUpError) {
    console.error("Signup Error:", signUpError.message);
    // Provide a more user-friendly message for common errors
    if (signUpError.message.includes("User already registered")) {
        return { status: 'error', message: 'A user with this email address already exists.' };
    }
    return { status: 'error', message: `Failed to create account: ${signUpError.message}` };
  }

  if (!signUpData.user) {
    return { status: 'error', message: 'Account created, but could not retrieve user details. Please try logging in.' };
  }
  
  // 5. Return a success message. The /auth/callback route will handle the final redirect.
  const successMessage = isFirstUser 
    ? 'Super admin account created! Please check your email to confirm your sign-up.'
    : 'Account created! Your application is pending approval. You will receive an email once it has been reviewed.';
  
  return {
    status: 'success',
    message: successMessage,
  }
}
