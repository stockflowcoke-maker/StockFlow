
"use server";
import { z } from "zod";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";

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

  // The confirmation link will be sent to the user's email.
  // It will redirect to the URL specified in NEXT_PUBLIC_APP_URL.
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        business_name: businessName,
        phone_number: phoneNumber,
        role: 'admin',
        status: 'pending' 
      },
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
  
  return {
    status: 'success',
    message: 'Account created! Please check your email to confirm your sign-up.'
  }
}
