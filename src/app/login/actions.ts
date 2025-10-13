
"use server";

import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/admin";
import { sendVerificationCode } from "@/lib/twilio";

type State = {
  status: "error" | "success" | "rejected" | "requires_2fa";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Invalid input" };
  }

  const { email, password } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // 1. Authenticate the user's password
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
      if (authError.message === 'Email not confirmed') {
        return { status: "error", message: "Your email is not confirmed. Please check your inbox for a confirmation link." };
      }
      return { status: "error", message: "Invalid credentials. Please check your email and password." };
  }

  if (!authData.user) {
      return { status: "error", message: "An unexpected error occurred. Could not retrieve user details." };
  }
  
  // After successful login, the /auth/callback route will handle role-based redirection
  // This simplifies the login action significantly. The session is now set.
  // The middleware will run on the next navigation and the user will be redirected by the callback logic.
  // We can just redirect to the callback to trigger the final part of the flow.
  redirect('/auth/callback');
}
