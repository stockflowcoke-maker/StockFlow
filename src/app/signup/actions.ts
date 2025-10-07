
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

  // The 'handle_new_user' trigger will automatically create the corresponding profile.
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/login`,
        data: {
            full_name: fullName,
            business_name: businessName,
            phone_number: phoneNumber,
            role: 'admin', // Set role in metadata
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
  
  // The trigger we created now handles setting the status to 'active'
  return {
    status: "success",
    message: "Your account has been created successfully! You can now log in.",
  };
}
