import HeroSection from "@/components/homePage/bannar";
import ContactSection from "@/components/homePage/contactUs";
import Navbar from "@/components/navbar";
import Image from "next/image";

export default function Home() {
  return (
    
    <div>
      <HeroSection />
      <ContactSection />
    </div>
  );
}
