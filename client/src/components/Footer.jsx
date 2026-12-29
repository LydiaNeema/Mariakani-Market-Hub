import Image from "next/image";
import Link from "next/link";
import { TOWNS } from "@/lib/locations";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="" width={32} height={32} className="object-contain" />
            <span className="text-lg font-bold tracking-tight text-gray-900">
              Market<span className="text-brand">place</span>
            </span>
          </Link>
          <p className="mt-3 text-sm text-gray-600">
            Local shops, services and events, all in one place. Starting in Mariakani.
          </p>
        </div>

        <nav aria-label="Explore">
          <h2 className="text-sm font-semibold text-gray-900">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li><Link href="/products" className="hover:text-brand">Products</Link></li>
            <li><Link href="/businesses" className="hover:text-brand">Businesses</Link></li>
            <li><Link href="/services" className="hover:text-brand">Services</Link></li>
            <li><Link href="/events" className="hover:text-brand">Events</Link></li>
          </ul>
        </nav>

        <nav aria-label="For businesses">
          <h2 className="text-sm font-semibold text-gray-900">For businesses</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li><Link href="/business/new" className="hover:text-brand">List your business (free)</Link></li>
            <li><Link href="/account" className="hover:text-brand">My account</Link></li>
            <li><Link href="/register" className="hover:text-brand">Create an account</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-gray-900">Towns</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            {TOWNS.map((t) => (
              <li key={t.slug}>
                {t.name}
                {!t.active && <span className="ml-1.5 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">coming soon</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-100">
        <p className="mx-auto max-w-[1200px] px-6 py-5 text-xs text-gray-500">© {new Date().getFullYear()} Marketplace. All rights reserved.</p>
      </div>
    </footer>
  );
}
