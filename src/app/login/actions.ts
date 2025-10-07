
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
  if (profile.status !== "active") {
    await supabase.auth.signOut();
    if (profile.status === "pending") {
      return {
        status: "pending_approval",
        message: "Your account is pending approval from a super admin.",
      };
    }
    if (profile.status === "rejected") {
      return {
        status: "rejected",
        message: "Your account registration was rejected. Please contact support.",
      };
    }
    return {
      status: "error",
      message: "Your account is not active. Please contact support.",
    };
  }

  // If status is 'active', redirect based on role
  switch (profile.role) {
    case "super_admin":
      redirect("/super-admin-dashboard");
    case "admin":
      redirect("/admin-dashboard");
    case "staff":
    case "cashier":
    case "stock_manager":
       await supabase.auth.signOut();
       return {
        status: "error",
        message: "Staff members must use the Staff Login page.",
      };
    default:
      await supabase.auth.signOut();
      return {
        status: "error",
        message: "Invalid role for this application. Please contact support.",
      };
  }
}
