import { Projects } from "@/screens/projects";
import { getMetaData } from "@/app/layout";

export const metadata = getMetaData({
  name: "Projects",
  description: "Projects page platformz",
});

export default function Page() {
  return (
    <main className="page">
      <Projects />
    </main>
  );
}
