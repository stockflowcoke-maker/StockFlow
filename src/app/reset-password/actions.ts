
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
    email: z.string().email(),
    token: z.string().min(6, { message: "Your OTP must be 6 digits."}),
});


export async function resetPasswordAction(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0].message };
  }
  
  const { email, token } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // 1. Verify the One-Time Password (OTP)
  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'recovery'
  });

  if (error) {
    return { status: "error", message: "The OTP is invalid or has expired. Please request a new one." };
  }
  
  // If OTP is valid, Supabase automatically creates an authenticated session.
  // We can now redirect the user to the secure password update page.
  redirect('/update-password');
}
