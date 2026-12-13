import { NextResponse } from "next/server";
import { searchCatalog } from "@/lib/commerce";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const after = searchParams.get("after");
  const firstRaw = Number(searchParams.get("first") || 24);
  const first = Number.isInteger(firstRaw)
    ? Math.min(50, Math.max(1, firstRaw))
    : 24;

  const result = await searchCatalog(q, after, first);
  if (result.status === "unconfigured") {
    return NextResponse.json(
      { ok: false, status: result.status, error: result.error },
      { status: 503 }
    );
  }
  if (result.status === "error") {
    return NextResponse.json(
      { ok: false, status: result.status, error: result.error },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    products: result.products,
    pageInfo: result.pageInfo,
    articles: result.articles,
  });
}
