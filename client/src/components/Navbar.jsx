"use client";
import Image from "next/image";
import React from "react";

export default function Navbar() {
  return (
    <nav className="bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] fixed w-full top-0 z-50 border-b border-gray-100">
      <div className="max-w-[1200px] mx-auto flex items-center justify-between py-4 px-6">
        {/* Left: Logo + Brand Name */}
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Mariakani Marketplace logo"
            width={32}
            height={32}
            className="object-contain"
          />
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            Mariakani <span className="text-[#007A33]">Marketplace</span>
          </span>
        </div>

        {/* Combined Navigation Links + Buttons - NO GAP */}
        <div className="hidden md:flex items-center gap-8">
          {/* Navigation Links */}
          <ul className="flex items-center gap-8 text-[15px] font-medium text-gray-700">
            <li>
              <a 
                href="#" 
                className="hover:text-[#007A33] transition-colors duration-200 py-2"
              >
                Home
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="hover:text-[#007A33] transition-colors duration-200 py-2"
              >
                Categories
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="hover:text-[#007A33] transition-colors duration-200 py-2"
              >
                Events
              </a>
            </li>
            <li>
              <a 
                href="#" 
                className="hover:text-[#007A33] transition-colors duration-200 py-2"
              >
                List Your Business
              </a>
            </li>
          </ul>

          {/* Buttons - directly next to links */}
          <div className="flex items-center gap-3">
            <a
              href="#"
              className="px-5 py-2.5 border border-[#007A33] text-[#007A33] bg-transparent rounded-lg text-sm font-semibold hover:bg-[#007A33] hover:text-white transition-all duration-200 whitespace-nowrap"
            >
              Login
            </a>
            <a
              href="#"
              className="px-5 py-2.5 bg-[#007A33] text-white rounded-lg text-sm font-semibold hover:bg-[#006629] transition-all duration-200 shadow-sm hover:shadow-md whitespace-nowrap"
            >
              Register Business
            </a>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden flex flex-col gap-1.5 w-6 h-6">
          <span className="w-full h-0.5 bg-gray-700 rounded"></span>
          <span className="w-full h-0.5 bg-gray-700 rounded"></span>
          <span className="w-full h-0.5 bg-gray-700 rounded"></span>
        </button>
      </div>
    </nav>
  );
}