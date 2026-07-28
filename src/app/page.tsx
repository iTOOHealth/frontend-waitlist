"use client"
import Image from "next/image";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import FadeIn from "./components/animations";

export default function Home() {
  return (
    <div className="">
      <FadeIn>
        <Navbar/>
      </FadeIn>
      <FadeIn>
        <Hero/>
      </FadeIn>
    </div>
  );
}
