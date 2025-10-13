
"use server";

import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { redirect } from 'next/navigation';

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
});


export async function updatePasswordAction(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0].message };
  }
  
  const { password } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // The user should already be in an authenticated state from the OTP verification.
  // We can now update their password.
  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    return { status: "error", message: `Could not update password: ${error.message}` };
  }
  
  // Invalidate the session after password change to force re-login for security.
  await supabase.auth.signOut();
  
  return {
    status: 'success',
    message: 'Password updated successfully! You can now log in with your new password.'
  }
}
