
import Link from "next/link";
import { ArrowRight, Heart, Plus } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-white via-rose-50/50 to-pink-100/70">
      <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:px-8">

        {/* Left Content */}
        <div className="relative z-10">

          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-rose-100 px-5 py-2.5 text-sm font-semibold text-rose-600">
            <Heart size={18} fill="currentColor" className="animate-pulse" />
            Give Blood, Save Lives
          </div>

          {/* Heading */}
          <h1 className="text-5xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
            Donate Blood,
            <span className="mt-2 block text-rose-600">
              Save Lives.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            A small act of kindness can make a big difference.
            Your one donation can bring hope to someone who
            needs it most. Join our community and become a
            lifesaver today.
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/donation-requests"
              className="inline-flex items-center gap-3 rounded-xl bg-rose-600 px-7 py-4 font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-1 hover:bg-rose-700"
            >
              Donate Now
              <ArrowRight size={20} />
            </Link>

            <Link
              href="/create-donation-request"
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-7 py-4 font-bold text-rose-600 transition hover:bg-rose-50"
            >
              <Plus size={20} />
              Request Blood
            </Link>
          </div>

          {/* Trust Info */}
          <div className="mt-12 flex flex-wrap items-center gap-6">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900">
                Every Drop
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Makes a difference
              </p>
            </div>

            <div className="h-12 w-px bg-rose-200" />

            <div>
              <h3 className="text-2xl font-extrabold text-rose-600">
                One Donation
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Can help save lives
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Custom SVG */}
        <div className="relative flex items-center justify-center">

          {/* Background Decoration */}
          <div className="absolute h-[380px] w-[380px] rounded-full bg-rose-200/40 blur-3xl sm:h-[480px] sm:w-[480px]" />

          <div className="relative flex aspect-square w-full max-w-[520px] items-center justify-center rounded-[45px] border border-white/80 bg-white/60 shadow-[0_25px_80px_rgba(225,29,72,0.10)] backdrop-blur-sm">

            {/* Floating Hearts */}
            <Heart
              className="absolute left-12 top-16 animate-pulse text-rose-400"
              size={30}
              fill="currentColor"
            />

            <Heart
              className="absolute bottom-20 right-12 animate-pulse text-pink-400"
              size={24}
              fill="currentColor"
            />

            {/* Custom SVG Illustration */}
            <svg
              viewBox="0 0 500 500"
              className="relative z-10 w-[90%] max-w-[460px] drop-shadow-xl"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Blood donation bag connected to a heart"
              role="img"
            >
              <defs>
                <linearGradient
                  id="bagGradient"
                  x1="120"
                  y1="120"
                  x2="280"
                  y2="340"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#FB7185" />
                  <stop offset="1" stopColor="#BE123C" />
                </linearGradient>

                <linearGradient
                  id="bloodGradient"
                  x1="180"
                  y1="220"
                  x2="180"
                  y2="310"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#F43F5E" />
                  <stop offset="1" stopColor="#9F1239" />
                </linearGradient>

                <linearGradient
                  id="heartGradient"
                  x1="320"
                  y1="100"
                  x2="410"
                  y2="220"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#FB7185" />
                  <stop offset="1" stopColor="#E11D48" />
                </linearGradient>

                <clipPath id="bagClip">
                  <rect
                    x="112"
                    y="116"
                    width="150"
                    height="195"
                    rx="24"
                  />
                </clipPath>
              </defs>

              {/* IV Bag Top Hook */}
              <path
                d="M167 95 V77 C167 57 207 57 207 77 V95"
                stroke="#E11D48"
                strokeWidth="9"
                strokeLinecap="round"
              />

              {/* Blood Bag */}
              <rect
                x="105"
                y="95"
                width="164"
                height="225"
                rx="28"
                fill="white"
                stroke="#E11D48"
                strokeWidth="9"
              />

              {/* Blood inside bag */}
              <g clipPath="url(#bagClip)">
                <path
                  d="M110 220 Q150 205 190 220 T265 215 V320 H110 Z"
                  fill="url(#bloodGradient)"
                />

                <path
                  d="M115 220 Q150 208 190 220 T260 215"
                  stroke="#FDA4AF"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>

              {/* Bag Measurement Lines */}
              <g
                stroke="#E11D48"
                strokeWidth="5"
                strokeLinecap="round"
              >
                <path d="M125 140 H153" />
                <path d="M125 158 H143" />
                <path d="M125 176 H153" />
                <path d="M125 194 H143" />
              </g>

              {/* Medical Cross */}
              <path
                d="M173 137 H201 V165 H229 V193 H201 V221 H173 V193 H145 V165 H173 Z"
                fill="white"
                transform="translate(0 0) scale(0.85) translate(28 28)"
              />

              {/* Bag Bottom Connector */}
              <path
                d="M165 320 V345 H209 V320"
                stroke="#E11D48"
                strokeWidth="9"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Connected Tube */}
              <path
                d="M187 345 V365 C187 390 125 387 125 423 C125 449 168 450 168 425 C168 399 211 399 211 430 C211 457 267 454 267 425 V400 C267 374 291 370 312 370"
                stroke="#E11D48"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Heart Outline */}
              <path
                d="M315 165 C280 130 291 79 335 72 C361 67 380 83 390 101 C408 70 448 66 470 91 C495 120 479 158 448 184 L390 233 L330 184 C324 178 319 171 315 165Z"
                fill="white"
                stroke="url(#heartGradient)"
                strokeWidth="9"
                strokeLinejoin="round"
              />

              {/* Blood Drop inside Heart */}
              <path
                d="M390 111 C390 111 353 157 353 174 C353 196 370 211 390 211 C410 211 427 196 427 174 C427 157 390 111 390 111Z"
                fill="url(#heartGradient)"
              />

              <path
                d="M372 171 C372 159 381 145 385 140"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Heart Highlight */}
              <path
                d="M321 132 C314 111 324 91 342 86"
                stroke="#FDA4AF"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Decorative Wave */}
      <div className="absolute -bottom-16 -left-10 h-32 w-[110%] rotate-2 rounded-[50%] bg-rose-200/40" />
    </section>
  );
}
