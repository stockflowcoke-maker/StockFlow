
import { createClient } from "@/lib/supabase/server";
import { ClientsTable } from "./clients-table";

async function getProfiles() {
    const supabase = createClient();
    const { data: profiles, error } = await supabase.from("profiles").select("*");

    if (error) {
        console.error("Error fetching profiles:", error);
        return [];
    }
    return profiles;
}

export default async function ClientsPage() {
    const profiles = await getProfiles();

    return (
        <div className="flex flex-col gap-4 py-4">
            <h1 className="text-2xl font-bold">Clients</h1>
            <p className="text-muted-foreground">Manage client accounts and approvals.</p>
            <ClientsTable data={profiles} />
        </div>
    )
}
