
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

  // This will send a six-digit OTP to the user's email.
  // The `type: 'recovery'` option is crucial for sending the OTP.
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  });


  if (error) {
    console.error("Forgot Password Error:", error.message);
    return {
      status: "error",
      message: "Could not send password reset OTP. Please try again.",
    };
  }

  // Redirect to the reset page where the user will enter the OTP.
  // We pass the email in the query params to use on the reset page.
  redirect(`/reset-password?email=${encodeURIComponent(email)}`);
}
