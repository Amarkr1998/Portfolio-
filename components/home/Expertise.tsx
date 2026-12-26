import SectionHeader from "@/components/home/SectionHeader";
import ExpertiseExplorer from "@/components/home/ExpertiseExplorer";
import TechUniverse from "@/components/home/TechUniverse";

export default function Expertise() {
  return (
    <section id="stack" aria-labelledby="stack-heading" className="section">
      <div className="container-x">
        <SectionHeader title="Technology, traced to the work" id="stack-heading">
          <p>
            Larger points are technologies used professionally. Smaller ones come from independent projects, and the smallest are on the skills list without a project here yet.
          </p>
        </SectionHeader>
        <div data-modes="cinematic engineering">
          <TechUniverse />
        </div>
        <div data-modes="recruiter lite">
          <ExpertiseExplorer />
        </div>
      </div>
    </section>
  );
}
