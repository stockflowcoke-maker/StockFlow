
import { createClient } from "@/lib/supabase/server";
import { ClientsTable } from "./clients-table";
import { redirect } from "next/navigation";

// This page is now redundant as the clients table is displayed on the main dashboard.
// We redirect to the main dashboard to avoid confusion.
export default async function ClientsPage() {
    redirect('/super-admin-dashboard');
}
