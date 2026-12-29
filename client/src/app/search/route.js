// The home page search box sends ?type=products&q=rice here, and we forward
// to the right listing page. Works without JavaScript.
import { NextResponse } from "next/server";

const TARGETS = { products: "/products", businesses: "/businesses", services: "/services", events: "/events" };

export function GET(request) {
  const url = new URL(request.url);
  const target = TARGETS[url.searchParams.get("type")] ?? "/businesses";
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const destination = new URL(target, url);
  if (q) destination.searchParams.set("q", q);
  return NextResponse.redirect(destination);
}
