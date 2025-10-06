
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

type State = {
  status: "success" | "error";
  message: string;
} | null;

const schema = z.object({
  fullName: z.string().min(1, { message: "Full name is required." }),
  businessName: z.string().min(1, { message: "Business name is required." }),
  phoneNumber: z.string().min(1, { message: "Phone number is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

export async function signup(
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

  const { email, password, fullName, businessName, phoneNumber } = parsed.data;

  // 1. Create user in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
        data: {
            full_name: fullName,
        }
    }
  });

  if (authError) {
    return {
      status: "error",
      message: authError.message,
    };
  }

  if (!authData.user) {
    return {
      status: "error",
      message: "An unexpected error occurred. Could not create user.",
    };
  }

  // 2. On success, insert profile
  const { error: profileError } = await supabase.from("profiles").insert({
    id: authData.user.id,
    full_name: fullName,
    business_name: businessName,
    email: email,
    phone_number: phoneNumber,
    role: "admin",
    status: "pending",
  });

  if (profileError) {
    // If profile insert fails, we should ideally delete the auth user
    // to allow them to try again. This is an advanced operation.
    // For now, we'll return a generic error.
    return {
      status: "error",
      message:
        "Could not save your profile information. Please contact support.",
    };
  }
  
  // 3. Show success message - we don't redirect, the form will display the success state.
  return {
    status: "success",
    message: "Your account has been created and is pending approval. You’ll receive an email once approved."
  }
}
