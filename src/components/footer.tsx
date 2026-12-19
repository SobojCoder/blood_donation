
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
} from "lucide-react";
import { BsYoutube } from "react-icons/bs";
import { FaFacebook, FaInstagram } from "react-icons/fa6";

async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-white">

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 pt-16">
        <div className="bg-red-600 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">

          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-3">
              <Heart size={22} fill="white" />
              <span className="text-red-100 font-semibold">
                Be Someone&apos;s Hero
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold">
              Your Blood Can Save a Life!
            </h2>

            <p className="text-red-100 mt-2">
              Join our community and become a life-saving blood donor.
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-white text-red-600 px-7 py-3.5 rounded-xl font-bold hover:bg-red-50 transition shrink-0"
          >
            Become a Donor
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 pt-16 pb-10">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2 mb-5">
              <div className="w-11 h-11 bg-red-600 rounded-xl flex items-center justify-center">
                <Droplet size={27} fill="white" />
              </div>

              <span className="text-2xl font-bold">
                Blood<span className="text-red-500">Connect</span>
              </span>
            </Link>

            <p className="text-gray-400 leading-7 text-sm mb-6">
              Connecting blood donors with people in need.
              Together, we can make every drop count and
              create a healthier community.
            </p>

            <div className="flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-red-600 flex items-center justify-center transition"
              >
                <FaFacebook size={19} />
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-red-600 flex items-center justify-center transition"
              >
                <FaInstagram size={19} />
              </a>

              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-10 h-10 rounded-full bg-gray-800 hover:bg-red-600 flex items-center justify-center transition"
              >
                <BsYoutube size={19} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-6">
              Quick Links
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">
              <li>
                <Link href="/" className="hover:text-red-500 transition">
                  Home
                </Link>
              </li>

              <li>
                <Link href="/about" className="hover:text-red-500 transition">
                  About Us
                </Link>
              </li>

              <li>
                <Link href="/donors" className="hover:text-red-500 transition">
                  Find Blood Donors
                </Link>
              </li>

              <li>
                <Link href="/request-blood" className="hover:text-red-500 transition">
                  Request Blood
                </Link>
              </li>

              <li>
                <Link href="/contact" className="hover:text-red-500 transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="text-lg font-bold mb-6">
              Useful Links
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">
              <li>
                <Link href="/register" className="hover:text-red-500 transition">
                  Become a Donor
                </Link>
              </li>

              <li>
                <Link href="/login" className="hover:text-red-500 transition">
                  Donor Login
                </Link>
              </li>

              <li>
                <Link href="/register" className="hover:text-red-500 transition">
                  Create Account
                </Link>
              </li>

              <li>
                <Link href="/faq" className="hover:text-red-500 transition">
                  Frequently Asked Questions
                </Link>
              </li>

              <li>
                <Link href="/privacy-policy" className="hover:text-red-500 transition">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-bold mb-6">
              Contact Information
            </h3>

            <ul className="space-y-5 text-sm text-gray-400">

              <li className="flex items-start gap-3">
                <MapPin size={19} className="text-red-500 shrink-0 mt-1" />
                <span>
                  Dhaka, Bangladesh
                </span>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={19} className="text-red-500 shrink-0" />
                <a href="tel:+8801234567890" className="hover:text-red-500 transition">
                  +880 1234 567890
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Mail size={19} className="text-red-500 shrink-0" />
                <a href="mailto:info@bloodconnect.org" className="hover:text-red-500 transition break-all">
                  info@bloodconnect.org
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Clock size={19} className="text-red-500 shrink-0" />
                <span>24/7 Blood Request Support</span>
              </li>

            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 my-10" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-5 text-sm text-gray-500">

          <p className="text-center md:text-left">
            © <CopyrightYear /> BloodConnect. All rights reserved.
          </p>

          <div className="flex items-center gap-2">
            Made with
            <Heart size={16} className="text-red-500" fill="currentColor" />
            for humanity
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/privacy-policy"
              className="hover:text-red-500 transition"
            >
              Privacy
            </Link>

            <Link
              href="/terms"
              className="hover:text-red-500 transition"
            >
              Terms
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
