import type { Metadata } from "next";
import ContactSection from "@/components/homePage/contactUs";

export const metadata: Metadata = {
  title: "Contact Us | LifeDrop",
  description:
    "Get in touch with the LifeDrop team about blood donation, requests, or partnerships.",
};

export default function ContactPage() {
  return <ContactSection />;
}
