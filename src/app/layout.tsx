import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { Suspense } from "react";
import ConditionalLayout from "@/components/conditionalLayout";
import Chatbot from "@/components/chatbot";
import CustomCursor from "@/components/CustomCursor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Blood Donation | Donate Blood, Save Lives",
    template: "%s | Blood Donation",
  },
  description:
    "Join our Blood Donation platform to save lives. Find blood donors, request blood donations, and connect with people who are ready to help in emergencies.",
  keywords: [
    "Blood Donation",
    "Donate Blood",
    "Blood Donor",
    "Find Blood Donors",
    "Blood Request",
    "Save Lives",
    "Blood Donation Bangladesh",
  ],
  authors: [{ name: "Blood Donation Team" }],
  openGraph: {
    title: "Blood Donation | Donate Blood, Save Lives",
    description:
      "Donate blood, help people in need, and become a lifesaver. Join our blood donation community.",
    siteName: "Blood Donation",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <CustomCursor />
          <ConditionalLayout>
            {children}
            </ConditionalLayout>
          <Chatbot />
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}
