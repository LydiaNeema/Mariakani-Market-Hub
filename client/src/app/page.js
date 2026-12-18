"use client";
import React from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";

export default function LandingPage(){
    return (
       <main className="min-h-screen bg-gray-50 text-gray-800">
        <Navbar/>
      {/* HERO */}
      <section
        id="home"
        className="relative flex items-center justify-center text-center w-full min-h-[80vh] bg-gray-900/50 overflow-hidden"
        aria-label="Hero">
        <Image
          src="/mariakani website."
          alt="Mariakani market place in Kenya"
          priority
          fill
          className="object-cover object-center brightness-75"
        />
        </section>
       </main>
    )
}