import {createClient} from "@supabase/supabase-js/src";

export const supabase = createClient(
    "https://aolfzvuvbgwwmoqotimq.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvbGZ6dnV2Ymd3d21vcW90aW1xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1ODA4ODIsImV4cCI6MjA3MTE1Njg4Mn0.tsUAESuphxtC4nDWvVz32eAW1B5b9xONXq-P4pT_7uU")