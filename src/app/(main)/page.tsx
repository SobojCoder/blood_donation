import HeroSection from "@/components/homePage/bannar";
import ContactSection from "@/components/homePage/contactUs";
import Feature from "@/components/homePage/feature";
import Navbar from "@/components/navbar";
import Image from "next/image";

export default function Home() {
  return (
    
    <div>
      <HeroSection />
      <Feature />
      <ContactSection />
    </div>
  );
}
