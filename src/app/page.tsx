import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { HashScroll } from "@/components/ui/HashScroll";
import { BriefProvider } from "@/components/brief/BriefContext";
import { BootIntro } from "@/components/sections/BootIntro";
import { Hero } from "@/components/sections/Hero";
import { Teardown } from "@/components/sections/Teardown";
import { CriticNoun } from "@/components/sections/CriticNoun";
import { Services } from "@/components/sections/Services";
import { Products } from "@/components/sections/Products";
import { Works } from "@/components/sections/Works";
import { BriefBuilder } from "@/components/sections/BriefBuilder";
import { CriticStep } from "@/components/sections/CriticStep";
import { ContactLetter } from "@/components/sections/ContactLetter";

// Homepage section order — agreed with the client (see plan, 2026-12-12).
export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <BootIntro />
      <Nav />
      <BriefProvider>
        <main id="main">
          <Hero />
          <Teardown />
          <CriticNoun />
          <Services />
          <Products />
          <Works />
          <BriefBuilder />
          <CriticStep />
          <ContactLetter />
        </main>
      </BriefProvider>
      <Footer />
      <RevealObserver />
      <HashScroll />
    </>
  );
}
