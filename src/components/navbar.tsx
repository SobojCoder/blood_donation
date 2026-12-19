"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import {
  ChevronDown,
  Droplet,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

const menuItemClass =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 outline-none transition hover:bg-rose-50 hover:text-rose-600 data-highlighted:bg-rose-50 data-highlighted:text-rose-600";

function UserAvatar({
  name,
  image,
}: {
  name: string;
  image?: string | null;
}) {
  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatar can be a data URL or an external provider URL
      <img
        src={image}
        alt={name}
        className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-rose-100"
      />
    );
  }

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-600 text-base font-bold text-white ring-2 ring-rose-100">
      {initials}
    </span>
  );
}

export default function Navbar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  const navLinks = [
    { name: "Donation Requests", href: "/donation-requests" },
    { name: "Funding", href: "/funding" },
  ];

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Could not sign out.");
        return;
      }
      toast.success("Signed out.");
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  const user = session?.user;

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

          {isPending ? (
            <div className="h-11 w-11 animate-pulse rounded-full bg-gray-100" />
          ) : user ? (
            <BaseMenu.Root>
              <BaseMenu.Trigger
                aria-label="Open account menu"
                className="flex cursor-pointer items-center gap-1.5 rounded-full p-1 pr-2 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
              >
                <UserAvatar name={user.name} image={user.image} />
                <ChevronDown size={16} className="text-gray-500" />
              </BaseMenu.Trigger>

              <BaseMenu.Portal>
                <BaseMenu.Positioner
                  align="end"
                  sideOffset={10}
                  className="z-[100] outline-none"
                >
                  <BaseMenu.Popup className="w-72 origin-top-right rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-rose-100/60 outline-none transition-[opacity,transform] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
                    {/* User summary */}
                    <div className="mb-1 flex items-start gap-3 rounded-xl bg-rose-50/70 p-3">
                      <UserAvatar name={user.name} image={user.image} />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-gray-900">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                        {(user.bloodGroup || user.district) && (
                          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                            {user.bloodGroup && (
                              <span className="rounded-full bg-rose-600 px-2 py-0.5 text-white">
                                {user.bloodGroup}
                              </span>
                            )}
                            {user.district && (
                              <span className="rounded-full bg-white px-2 py-0.5 text-rose-700 ring-1 ring-rose-100">
                                {user.district}
                                {user.upazila ? `, ${user.upazila}` : ""}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <BaseMenu.LinkItem
                      render={<Link href="/profile" />}
                      closeOnClick
                      className={menuItemClass}
                    >
                      <User size={17} />
                      Profile
                    </BaseMenu.LinkItem>

                    <BaseMenu.LinkItem
                      render={<Link href="/dashboard" />}
                      closeOnClick
                      className={menuItemClass}
                    >
                      <LayoutDashboard size={17} />
                      Dashboard
                    </BaseMenu.LinkItem>

                    <BaseMenu.Separator className="my-1 h-px bg-gray-100" />

                    <BaseMenu.Item
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 outline-none transition hover:bg-red-50 data-highlighted:bg-red-50 data-highlighted:text-red-700 data-disabled:cursor-not-allowed data-disabled:opacity-60"
                    >
                      <LogOut size={17} />
                      {signingOut ? "Signing out..." : "Sign out"}
                    </BaseMenu.Item>
                  </BaseMenu.Popup>
                </BaseMenu.Positioner>
              </BaseMenu.Portal>
            </BaseMenu.Root>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-2xl px-4 py-3 font-bold text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
              >
                Sign In
              </Link>
              <Link
                href="/registration"
                className="rounded-2xl border-2 border-rose-600 px-6 py-3 font-bold text-rose-600 transition hover:bg-rose-50"
              >
                Registration
              </Link>
            </>
          )}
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

            {user && (
              <div className="flex items-start gap-3 rounded-2xl bg-rose-50 p-4">
                <UserAvatar name={user.name} image={user.image} />
                <div className="min-w-0">
                  <p className="truncate font-bold text-gray-900">{user.name}</p>
                  <p className="truncate text-xs text-gray-500">{user.email}</p>
                  {(user.bloodGroup || user.district) && (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      {user.bloodGroup && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-white">
                          {user.bloodGroup}
                        </span>
                      )}
                      {user.district && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-rose-700 ring-1 ring-rose-100">
                          {user.district}
                          {user.upazila ? `, ${user.upazila}` : ""}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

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

            {user && (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-4 py-3 font-semibold text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <User size={18} />
                  Profile
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-4 py-3 font-semibold text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>
              </>
            )}

            <Link
              href="/donate"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 font-bold text-white"
            >
              <Droplet size={19} fill="white" />
              Donate Now
            </Link>

            {user ? (
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-red-200 px-5 py-3 text-center font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={18} />
                {signingOut ? "Signing out..." : "Sign out"}
              </button>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border-2 border-rose-600 px-5 py-3 text-center font-bold text-rose-600"
                >
                  Sign In
                </Link>
                <Link
                  href="/registration"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border-2 border-rose-600 px-5 py-3 text-center font-bold text-rose-600"
                >
                  Registration
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
