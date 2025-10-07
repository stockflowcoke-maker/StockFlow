
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type State = {
  status: "error" | "success" | "rejected";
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

  // Step 1: Sign in the user.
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

  // Step 2: Fetch the user's profile to determine their role and status.
  // The RLS policy "Authenticated users can view their own profile" allows this call.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("status, role")
    .eq("id", authData.user.id)
    .single();
    
  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "Your profile could not be found. Please contact support.",
    };
  }

  // Step 3: Check user status.
  if (profile.status === "rejected") {
    await supabase.auth.signOut();
    return {
      status: "rejected",
      message: "Your account has been suspended. Please contact support.",
    };
  }
  
  if (profile.status !== "active") {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "Your account is not yet active. Please contact support.",
    };
  }

  // Step 4: Redirect based on role.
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
        message: "Your account role is not recognized. Please contact support.",
      };
  }
}
