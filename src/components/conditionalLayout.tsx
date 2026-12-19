"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Navbar from "./navbar";
import Footer from "./footer";

export default function ConditionalLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const hideLayoutRoutes = [
    "/sign-in",
    "/registration",
    "/dashboard",
  ];

  const hideLayout = hideLayoutRoutes.some((route) =>
    pathname.startsWith(route)
  );

  return (
    <>
      {!hideLayout && <Navbar />}

      {children}

      {!hideLayout && <Footer />}
    </>
  );
}