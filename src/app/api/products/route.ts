import { NextResponse } from "next/server";
import { getProductsSnapshot } from "@/lib/commerce";
import type { CollectionSortOption } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const after = searchParams.get("after");
  const query = searchParams.get("q") || undefined;
  const sort =
    (searchParams.get("sort") as CollectionSortOption) || "manual";
  const firstRaw = Number(searchParams.get("first") || 24);
  const first = Number.isInteger(firstRaw)
    ? Math.min(50, Math.max(1, firstRaw))
    : 24;

  const result = await getProductsSnapshot({ first, after, sort, query });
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
  });
}
