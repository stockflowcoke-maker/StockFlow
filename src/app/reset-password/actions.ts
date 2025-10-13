
"use server";

import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
    confirmPassword: z.string(),
    code: z.string(),
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
});


export async function resetPasswordAction(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0].message };
  }
  
  const { password, code } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // Exchange the code for a session. This is a critical step.
  const { error: sessionError } = await supabase.auth.exchangeCodeForSession(code);
  
  if (sessionError) {
    return { status: "error", message: "The password reset link is invalid or has expired." };
  }

  // If the session is successfully created, the user is now authenticated.
  // We can update their password.
  const { error: updateError } = await supabase.auth.updateUser({
    password: password,
  });

  if (updateError) {
    return { status: "error", message: `Could not update password: ${updateError.message}` };
  }
  
  // Invalidate the session after password change to force re-login for security.
  await supabase.auth.signOut();
  
  return {
    status: 'success',
    message: 'Password updated successfully. You can now log in with your new password.'
  }
}
