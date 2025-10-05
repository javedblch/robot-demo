/* eslint-disable @typescript-eslint/no-explicit-any */
export * from "./01-single";
import { Single } from "./01-single";
import { Screens } from "screens";
import { dataProjects } from "@/data/dataLists";
import { redirect } from "next/navigation";

type CharProps = {
  params: Promise<{ slug: string }>;
};

export async function Project(props: CharProps) {
  const { slug } = await props.params;
  const project: any = dataProjects.find(
    (project) => project.link.replace(/^\/projects\//, "").trim() === slug,
  );
  if (!project) {
    return redirect("/projects");
  }
  const nextProject: any =
    dataProjects.find((p) => p.id === project.id + 1) || dataProjects[0];

  return (
    <main className="page">
      <Screens.Home.Hero isLittle title={project.title} />
      <Single project={project} nextProject={nextProject} />
    </main>
  );
}
