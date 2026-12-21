import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gray-50 pt-18 text-gray-800">
      <Navbar />

      {/* HERO */}
      <section
        id="home"
        aria-label="Hero"
        className="relative flex min-h-[80vh] w-full items-center justify-center overflow-hidden text-center"
      >
        <Image
          src="/hero-mariakani.jpg"
          alt="Mariakani market in Kenya"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/55" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-white">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-300">
            Starting in Mariakani
          </p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Discover local businesses, products, services and events
          </h1>
          <p className="mt-4 text-lg text-gray-200">
            Find what you need near you, and help your business get found.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="#"
              className="rounded-lg bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Explore Marketplace
            </Link>
            <Link
              href="/business/new"
              className="rounded-lg border border-white px-6 py-3 font-semibold text-white transition-colors hover:bg-white hover:text-gray-900"
            >
              List your business
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}