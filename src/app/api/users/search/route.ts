import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ users: [] }, { status: 401 });
  }

  // Strip PostgREST filter syntax chars so the free-text query can't break the .or() expression.
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().replace(/[,()%]/g, "");
  if (query.length < 2) {
    return NextResponse.json({ users: [] });
  }

  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .neq("id", user.id)
    .or(`display_name.ilike.%${query}%,username.ilike.%${query}%`)
    .limit(10);

  return NextResponse.json({ users: data ?? [] });
}
