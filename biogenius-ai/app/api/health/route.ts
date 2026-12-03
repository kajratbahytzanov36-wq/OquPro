import { NextResponse } from "next/server";

/** Қандай сыртқы қызметтер бапталғанын көрсетеді (құпия мәндерсіз). */
export async function GET() {
  return NextResponse.json({
    ai: process.env.ANTHROPIC_API_KEY ? "live" : "demo",
    supabase: process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "configured" : "demo",
  });
}
