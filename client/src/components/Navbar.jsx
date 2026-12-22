"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Menu, X } from "lucide-react";
import { TOWNS, DEFAULT_TOWN, TOWN_COOKIE } from "@/lib/locations";
import { authClient } from "@/lib/auth-client";

const NAV_LINKS = [
  { href: "/products", label: "Products" },
  { href: "/businesses", label: "Businesses" },
  { href: "/services", label: "Services" },
  { href: "/events", label: "Events" },
];

function TownSelect({ value, onChange, id }) {
  return (
    <div className="relative flex items-center">
      <MapPin
        className="pointer-events-none absolute left-3 h-4 w-4 text-brand"
        aria-hidden="true"
      />
      <label htmlFor={id} className="sr-only">
        Choose your town
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-8 text-sm font-medium text-gray-800 hover:border-brand focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
      >
        {TOWNS.map((town) => (
          <option key={town.slug} value={town.slug} disabled={!town.active}>
            {town.name}
            {town.active ? "" : " (coming soon)"}
          </option>
        ))}
      </select>
      <span
        className="pointer-events-none absolute right-3 text-xs text-gray-500"
        aria-hidden="true"
      >
        ▾
      </span>
    </div>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [town, setTown] = useState(DEFAULT_TOWN);
  const router = useRouter();

// Show the town saved in the cookie (if it is one we offer).
useEffect(() => {
  const saved = document.cookie.match(new RegExp(`(?:^|; )${TOWN_COOKIE}=([^;]+)`))?.[1];
  if (saved && TOWNS.some((t) => t.slug === saved && t.active)) setTown(saved);
}, []);

// Save the new town for a year, then reload the page's data for that town.
function changeTown(slug) {
  setTown(slug);
  document.cookie = `${TOWN_COOKIE}=${slug}; path=/; max-age=31536000; samesite=lax`;
  router.refresh();
}
  const { data: session } = authClient.useSession();
const account = session
  ? { href: "/account", label: "My account" }
  : { href: "/login", label: "Log in" };

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      <div className="mx-auto flex h-18 max-w-[1200px] items-center justify-between gap-6 px-6">
        {/* Logo + name */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={closeMenu}>
          <Image src="/logo.png" alt="" width={36} height={36} className="object-contain" />
          <span className="text-xl font-bold tracking-tight text-gray-900">
            Market<span className="text-brand">place</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden flex-1 items-center justify-end gap-6 lg:flex">
          <ul className="flex items-center gap-6 text-[15px] font-medium text-gray-700">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="py-2 transition-colors hover:text-brand">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="w-44">
            <TownSelect id="town-desktop" value={town} onChange={changeTown} />
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={account.href}
              className="whitespace-nowrap rounded-lg border border-brand px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              {account.label}
            </Link>
            <Link
              href="/business/new"
              className="whitespace-nowrap rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
            >
              List your business
            </Link>
          </div>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div id="mobile-menu" className="border-t border-gray-100 bg-white px-6 pb-6 pt-4 lg:hidden">
          <TownSelect id="town-mobile" value={town} onChange={changeTown} />

          <ul className="mt-4 flex flex-col text-base font-medium text-gray-800">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="block rounded-lg px-3 py-3 hover:bg-gray-50 hover:text-brand"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-col gap-3">
            <Link
              href={account.href}
              onClick={closeMenu}
              className="rounded-lg border border-brand py-3 text-center font-semibold text-brand"
            >
              {account.label}
            </Link>
            <Link
              href="/business/new"
              onClick={closeMenu}
              className="rounded-lg bg-brand py-3 text-center font-semibold text-white"
            >
              List your business
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}