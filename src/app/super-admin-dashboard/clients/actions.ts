
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateClientStatus(id: string, status: "active" | "rejected") {
    const supabase = createClient();

    const { error } = await supabase
        .from("profiles")
        .update({ status })
        .eq("id", id);

    if (error) {
        console.error("Error updating client status:", error);
        return { success: false, message: "Failed to update client status." };
    }

    revalidatePath("/super-admin-dashboard/clients");
    return { success: true, message: `Client status updated to ${status}.` };
}
