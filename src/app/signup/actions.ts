
"use server";
import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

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

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const errorMessage = parsed.error.errors.map(e => e.message).join(', ');
    return { status: "error", message: errorMessage };
  }
  
  const supabase = createServerActionClient({ cookies });
  const { email, password, fullName, businessName, phoneNumber } = parsed.data;

  // This is the correct and secure way to handle user registration with email confirmation.
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // This metadata is used by the handle_new_user trigger in the database
      // to create the corresponding 'profiles' entry.
      data: {
        full_name: fullName,
        business_name: businessName,
        phone_number: phoneNumber,
        role: 'admin',
        status: 'pending' // Status is pending until email is confirmed.
      },
      // This is the crucial fix: It tells Supabase where to redirect the user
      // AFTER they click the confirmation link in their email.
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`
    }
  });

  if (signUpError) {
    console.error("Signup Error:", signUpError.message);
    return { status: 'error', message: `Failed to create account: ${signUpError.message}` };
  }

  if (!signUpData.user) {
    return { status: 'error', message: 'Account created, but could not retrieve user details. Please try logging in.' };
  }
  
  // After a successful sign-up, show a success message prompting the user to check their email.
  return {
    status: 'success',
    message: 'Account created! Please check your email to confirm your sign-up.'
  }
}
