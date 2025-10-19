import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://etlstzmogvjuicgzicyr.supabase.co", // your Supabase URL
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV0bHN0em1vZ3ZqdWljZ3ppY3lyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NTk2MzUsImV4cCI6MjA3NTQzNTYzNX0.OllugU1bnLCa0OjcBn-tV_lMsZsCFal13NFEGKJrERo"              // your real anon key
);

async function testLogin() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: "collinslagat1901@gmail.com",   // use your real test user email
    password: "@collins2003",  // the actual password you registered with
  });

  console.log("Data:", data);
  console.log("Error:", error);
}

testLogin();
