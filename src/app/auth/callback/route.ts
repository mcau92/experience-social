import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = requestUrl.searchParams.get("next") ?? "/app";
  const safeNextPath = nextPath.startsWith("/") ? nextPath : "/app";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${requestUrl.origin}${safeNextPath}`);
    }
  }

  return NextResponse.redirect(`${requestUrl.origin}/login?error=Autenticazione%20non%20riuscita`);
}
