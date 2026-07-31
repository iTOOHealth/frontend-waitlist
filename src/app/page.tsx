"use client";

import React from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Overview from "./components/Overview";
import Features from "./components/Features";
import WaitlistSteps from "./components/WaitlistSteps";
import FooterCTA from "./components/FooterCTA";
import FadeIn from "./components/animations";

export default function Home() {
  return (
    <main className="min-h-screen bg-white selection:bg-teal-500 selection:text-white">
      <Navbar />
      
      <FadeIn>
        <Hero />
      </FadeIn>

      <FadeIn>
        <Overview />
      </FadeIn>

      <FadeIn>
        <Features />
      </FadeIn>

      <FadeIn>
        <WaitlistSteps />
      </FadeIn>

      <FadeIn>
        <FooterCTA />
      </FadeIn>
    </main>
  );
}
