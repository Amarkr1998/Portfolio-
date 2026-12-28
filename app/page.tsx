import World from "@/components/world/World";
import Hero from "@/components/home/Hero";
import Approach from "@/components/home/Approach";
import SelectedWork from "@/components/home/SelectedWork";
import IndependentProjects from "@/components/home/IndependentProjects";
import Experience from "@/components/home/Experience";
import Expertise from "@/components/home/Expertise";
import Explore from "@/components/home/Explore";
import About from "@/components/home/About";
import Contact from "@/components/home/Contact";

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="relative isolate outline-none">
      {/* On phones this picture is the first screen, before the live scene. */}
      <link rel="preload" as="image" href="/world/core-small.webp" media="(max-width: 1023px)" fetchPriority="high" />
      <World />
      <Hero />
      <Approach />
      <div className="slab">
        <SelectedWork />
        <IndependentProjects />
      </div>
      <Experience />
      <div className="slab slab-join">
        <Expertise />
        <Explore />
        <About />
      </div>
      <Contact />
    </main>
  );
}
