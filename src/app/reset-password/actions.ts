
"use server";

import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

type State = {
  status: "error" | "success";
  message: string;
} | null;

// This schema validates the complete form including OTP and new passwords.
const schema = z.object({
    email: z.string().email(),
    token: z.string().min(6, { message: "Your OTP must be 6 digits."}),
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
});


export async function resetPasswordAction(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0].message };
  }
  
  const { email, token, password } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // 1. Verify the One-Time Password (OTP)
  const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'recovery'
  });

  if (verifyError || !verifyData.user) {
    return { status: "error", message: "The OTP is invalid or has expired. Please request a new one." };
  }

  // 2. If OTP is valid, the user is authenticated for a short time. Update their password.
  const { error: updateError } = await supabase.auth.updateUser({
    password: password,
  });

  if (updateError) {
    return { status: "error", message: `Could not update password: ${updateError.message}` };
  }
  
  // 3. Invalidate the session after password change to force re-login for security.
  await supabase.auth.signOut();
  
  return {
    status: 'success',
    message: 'Password updated successfully! You can now log in with your new password.'
  }
}

