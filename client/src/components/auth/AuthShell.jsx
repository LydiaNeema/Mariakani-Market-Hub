import Image from "next/image";
import Link from "next/link";

// Shared frame for the login and registration pages.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <Image src="/logo.png" alt="" width={40} height={40} className="object-contain" />
          <span className="text-2xl font-bold tracking-tight text-gray-900">
            Market<span className="text-brand">place</span>
          </span>
        </Link>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>

        {footer && <p className="mt-6 text-center text-sm text-gray-600">{footer}</p>}
      </div>
    </main>
  );
}