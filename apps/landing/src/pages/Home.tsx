import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import TrustBar from "../components/TrustBar";
import Solutions from "../components/Solutions";
import SchoolFeatures from "../components/SchoolFeatures";
import DashboardShowcase from "../components/DashboardShowcase";
import HowItWorks from "../components/HowItWorks";
import ComingSoon from "../components/ComingSoon";
import Pricing from "../components/Pricing";
import FinalCTA from "../components/FinalCTA";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />

        <TrustBar />

        <Solutions />

        <SchoolFeatures />

        <DashboardShowcase />

        <HowItWorks />

        <ComingSoon />

        <Pricing />

        <FinalCTA />
      </main>

      <Footer />
    </>
  );
}