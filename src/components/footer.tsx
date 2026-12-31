
import Link from "next/link";
import {
  Heart,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Droplet,
  Clock,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { BsYoutube } from "react-icons/bs";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#090D18] text-white">

      {/* Top CTA Section */}
      <div className="mx-auto max-w-7xl px-5 pt-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-700 via-rose-600 to-red-500 px-7 py-10 md:px-12 md:py-12">

          {/* Background Decoration */}
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full border-[35px] border-white/10" />

          <div className="relative z-10 flex flex-col items-center justify-between gap-8 md:flex-row">

            <div className="max-w-xl text-center md:text-left">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-red-50">
                <Heart size={16} fill="currentColor" />
                Be Someone&apos;s Hero
              </div>

              <h2 className="text-3xl font-extrabold leading-tight md:text-4xl">
                A Single Donation Can
                <br className="hidden md:block" />
                Save Someone&apos;s Life.
              </h2>

              <p className="mt-4 text-sm leading-7 text-red-100 md:text-base">
                Your little contribution can bring a big change.
                Join our community and become a life-saving hero.
              </p>
            </div>

            <Link
              href="/registration"
              className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-red-600 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-red-50"
            >
              Become a Donor
              <ArrowRight size={19} />
            </Link>

          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16">

        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">

          {/* Brand Section */}
          <div>
            <Link href="/" className="mb-6 inline-flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-700 shadow-lg shadow-red-500/20">
                <Droplet size={29} fill="white" strokeWidth={1.5} />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Blood<span className="text-red-500">Connect</span>
                </h2>
                <p className="text-[10px] font-semibold tracking-[3px] text-gray-400">
                  DONATE. SAVE. REPEAT.
                </p>
              </div>

            </Link>

            <p className="max-w-xs text-sm leading-7 text-gray-400">
              Connecting generous blood donors with people in need.
              Together, we can make every drop count and build a
              healthier community.
            </p>

            {/* Social Links */}
            <div className="mt-7 flex items-center gap-3">

              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-[#151B2A] text-gray-300 transition hover:border-red-500 hover:bg-red-600 hover:text-white"
              >
                <FaFacebookF size={17} />
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-[#151B2A] text-gray-300 transition hover:border-red-500 hover:bg-red-600 hover:text-white"
              >
                <FaInstagram size={18} />
              </a>

              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-[#151B2A] text-gray-300 transition hover:border-red-500 hover:bg-red-600 hover:text-white"
              >
                <BsYoutube size={19} />
              </a>

            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-7 text-lg font-bold">
              Quick Links
              <span className="mt-2 block h-1 w-10 rounded-full bg-red-500" />
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">

              {[
                ["Home", "/"],
                ["About Us", "/about"],
                ["Donation Requests", "/donation-requests"],
                ["Create Donation Request", "/create-donation-request"],
                ["Contact Us", "/contact"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-2 transition hover:translate-x-1 hover:text-red-400"
                  >
                    <ArrowRight
                      size={14}
                      className="text-red-500 opacity-0 transition group-hover:opacity-100"
                    />
                    {label}
                  </Link>
                </li>
              ))}

            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="mb-7 text-lg font-bold">
              Useful Links
              <span className="mt-2 block h-1 w-10 rounded-full bg-red-500" />
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">

              <li>
                <Link
                  href="/registration"
                  className="transition hover:text-red-400"
                >
                  Become a Donor
                </Link>
              </li>

              <li>
                <Link
                  href="/sign-in"
                  className="transition hover:text-red-400"
                >
                  Donor Login
                </Link>
              </li>

              <li>
                <Link
                  href="/create-donation-request"
                  className="transition hover:text-red-400"
                >
                  Request Blood
                </Link>
              </li>

              <li>
                <Link
                  href="/faq"
                  className="transition hover:text-red-400"
                >
                  Frequently Asked Questions
                </Link>
              </li>

              <li>
                <Link
                  href="/privacy-policy"
                  className="transition hover:text-red-400"
                >
                  Privacy Policy
                </Link>
              </li>

            </ul>
          </div>

          {/* Contact Section */}
          <div>
            <h3 className="mb-7 text-lg font-bold">
              Get In Touch
              <span className="mt-2 block h-1 w-10 rounded-full bg-red-500" />
            </h3>

            <ul className="space-y-5 text-sm text-gray-400">

              <li className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <MapPin size={19} />
                </div>
                <div>
                  <p className="font-semibold text-white">Our Location</p>
                  <p className="mt-1">Dhaka, Bangladesh</p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Phone size={19} />
                </div>
                <div>
                  <p className="font-semibold text-white">Phone Number</p>
                  <a
                    href="tel:+8801234567890"
                    className="mt-1 block transition hover:text-red-400"
                  >
                    +880 1234 567890
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Mail size={19} />
                </div>
                <div>
                  <p className="font-semibold text-white">Email Address</p>
                  <a
                    href="mailto:info@bloodconnect.org"
                    className="mt-1 block break-all transition hover:text-red-400"
                  >
                    info@bloodconnect.org
                  </a>
                </div>
              </li>

              <li className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Clock size={19} />
                </div>
                <div>
                  <p className="font-semibold text-white">Support Hours</p>
                  <p className="mt-1">Available 24/7</p>
                </div>
              </li>

            </ul>
          </div>

        </div>

        {/* Trust Section */}
        <div className="mt-14 flex flex-col items-center justify-between gap-5 rounded-2xl border border-gray-800 bg-[#111827] px-6 py-5 md:flex-row">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 text-green-400">
              <ShieldCheck size={21} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Together for Humanity
              </p>
              <p className="text-xs text-gray-400">
                Every drop matters. Every donor is a hero.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <HeartHandshake size={20} className="text-red-500" />
            Made with love for humanity
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-gray-800 pt-7 text-center text-sm text-gray-500 md:flex-row">

          <p>
            © {currentYear} BloodConnect. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            <Link
              href="/privacy-policy"
              className="transition hover:text-red-400"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms"
              className="transition hover:text-red-400"
            >
              Terms & Conditions
            </Link>
          </div>

        </div>

      </div>
    </footer>
  );
}
