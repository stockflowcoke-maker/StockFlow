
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
});

export async function forgotPasswordAction(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  const { email } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  // Correctly call the resetPasswordForEmail function with the 'recovery' type to send an OTP
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/update-password`,
  });

  if (error) {
    console.error("Forgot Password Error:", error.message);
    return {
      status: "error",
      message: "Could not send password reset email. Please try again.",
    };
  }

  // Redirect to the reset page where the user will enter the OTP.
  redirect(`/reset-password?email=${encodeURIComponent(email)}`);
}
