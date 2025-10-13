
"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { checkVerificationCode } from "@/lib/twilio";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/admin";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
  code: z.string().length(6, "Verification code must be 6 digits."),
});

export async function verifyTwoFactorAction(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { status: "error", message: parsed.error.errors[0].message };
  }
  
  const { code } = parsed.data;
  const supabase = createServerActionClient({ cookies });

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { status: "error", message: "Your session has expired. Please log in again." };
  }

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("phone_number, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || !profile.phone_number) {
    return { status: "error", message: "Could not retrieve your profile or phone number." };
  }

  const isCodeValid = await checkVerificationCode(profile.phone_number, code);

  if (!isCodeValid) {
    return { status: "error", message: "The verification code is incorrect or has expired." };
  }

  // If code is valid, mark phone as verified and finalize login
  const { error: updateError } = await adminClient
    .from("profiles")
    .update({ is_phone_verified: true })
    .eq("id", user.id);

  if (updateError) {
    return { status: "error", message: "Failed to update your verification status. Please try again." };
  }

  // Set role claim and redirect
  await adminClient.auth.admin.updateUserById(user.id, {
    app_metadata: { user_role: profile.role }
  });

  switch (profile.role) {
    case "super_admin":
      redirect("/super-admin-dashboard");
    case "admin":
      redirect("/admin-dashboard");
    default:
      return { status: "error", message: "Invalid user role." };
  }
}
