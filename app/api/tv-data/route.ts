import { NextResponse } from "next/server";
import { allFlowers, allItems } from "../../lib/products";
import { getTvData } from "../../lib/fullPos";
import { getCigaretteSnapshot } from "../../lib/cigaretteFeed";

export const runtime = "nodejs";

// Always run the handler. Upstream Apps Script reads are cached for ~300s
// inside getTvData; this response itself is not cached (Cache-Control: no-store).
export const revalidate = 0;

export async function GET(request: Request) {
  const type = new URL(request.url).searchParams.get("type") || "flowers";
  const { body, headers } = await getTvData({
    type,
    staticFlowers: allFlowers,
    staticItems: allItems,
  });

  const cigarettes = await getCigaretteSnapshot();
  const selected = type === "items" && !cigarettes.tv.show ? body.filter(row => !("category" in row && /CIGARETTE|GRABBA/i.test(row.category+" "+row.name) && !/BACKWOOD|PAPER|WRAP|POUCH|ZYN|VELO/i.test(row.name))) : body;
  return NextResponse.json(selected, { headers: {
    ...headers,
    "x-tv-data-cig-tv": cigarettes.tv.show ? "1" : "0",
    "x-tv-data-cig-web": cigarettes.web.show ? "1" : "0",
  } });
}
