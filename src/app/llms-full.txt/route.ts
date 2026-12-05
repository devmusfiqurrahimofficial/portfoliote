import { NextResponse } from "next/server";
import { generateLlmsFullText } from "@/services/discovery.service";

export async function GET() {
  const markdown = await generateLlmsFullText();
  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
