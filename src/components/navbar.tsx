
"use client";

import Link from "next/link";
import { useState } from "react";
import { Droplet, Menu, X } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { name: "Donation Requests", href: "/donation-requests" },
    { name: "Funding", href: "/funding" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <nav className="mx-auto flex h-24 max-w-7xl items-center justify-between px-5 lg:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-600 shadow-lg shadow-rose-200">
            <Droplet size={30} fill="white" color="white" />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
              Life<span className="text-rose-600">Drop</span>
            </h1>
            <p className="text-[11px] font-semibold tracking-[2px] text-gray-400">
              BLOOD NETWORK
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-5 py-3 text-[16px] font-semibold text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/donate"
            className="flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-700"
          >
            <Droplet size={19} fill="white" />
            Donate Now
          </Link>

          <Link
            href="/registration"
            className="rounded-2xl border-2 border-rose-600 px-6 py-3 font-bold text-rose-600 transition hover:bg-rose-50"
          >
            Registration
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-xl p-2 text-gray-700 hover:bg-rose-50 lg:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={27} /> : <Menu size={27} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-5 py-5 shadow-lg lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 font-semibold text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
              >
                {link.name}
              </Link>
            ))}

            <Link
              href="/donate"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 font-bold text-white"
            >
              <Droplet size={19} fill="white" />
              Donate Now
            </Link>

            <Link
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl border-2 border-rose-600 px-5 py-3 text-center font-bold text-rose-600"
            >
              Registration
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
