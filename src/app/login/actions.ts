
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type State = {
  status: "error" | "success" | "pending_approval" | "rejected";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export async function login(
  prevState: State,
  formData: FormData
): Promise<State> {
  const supabase = createClient();

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password } = parsed.data;

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return {
      status: "error",
      message: "Invalid credentials. Please try again.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("status, role")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
     await supabase.auth.signOut();
    return {
      status: "error",
      message: "Profile not found. Please contact support.",
    };
  }

  // Check user status first
  switch (profile.status) {
    case "pending":
      await supabase.auth.signOut();
      return {
        status: "pending_approval",
        message: "Your account is pending approval from a super admin.",
      };
    case "rejected":
      await supabase.auth.signOut();
      return {
        status: "rejected",
        message: "Your account registration was rejected. Please contact support.",
      };
    case "active":
      // Status is active, proceed to role check.
      break;
    default:
      await supabase.auth.signOut();
      return {
        status: "error",
        message: "Unknown account status. Please contact support.",
      };
  }

  // Redirect based on role if status is 'active'
  if (profile.role === "super_admin") {
    redirect("/super-admin-dashboard");
  } else if (profile.role === "admin") {
    redirect("/admin-dashboard");
  } else {
    // Staff and other roles should use their specific login page
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "Invalid role for this login page. Staff should use the Staff Login.",
    };
  }
}
