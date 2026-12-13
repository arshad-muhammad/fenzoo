import { NextResponse } from "next/server";
import { getCollectionWithProducts } from "@/lib/commerce";
import type { CollectionSortOption } from "@/lib/types";

export async function GET(
  req: Request,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle } = await context.params;
  const { searchParams } = new URL(req.url);
  const after = searchParams.get("after");
  const sort =
    (searchParams.get("sort_by") as CollectionSortOption) || "manual";
  const firstRaw = Number(searchParams.get("first") || 24);
  const first = Number.isInteger(firstRaw)
    ? Math.min(50, Math.max(1, firstRaw))
    : 24;

  const result = await getCollectionWithProducts(handle, sort, after, first);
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
  if (!result.collection) {
    return NextResponse.json(
      { ok: false, error: "Collection not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    collection: result.collection,
    products: result.products,
    pageInfo: result.pageInfo,
  });
}
