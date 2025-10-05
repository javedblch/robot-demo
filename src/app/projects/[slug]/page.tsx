/* eslint-disable @typescript-eslint/no-explicit-any */
import { Project } from "@/screens/project";
import type { Metadata } from "next";
import { dataProjects } from "@/data/dataLists";

type CharProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: CharProps): Promise<Metadata> {
  try {
    const { slug } = await props.params;
    const project: any = dataProjects.find(
      (project) => project.link.replace(/^\/projects\//, "").trim() === slug,
    );
    return {
      title: `Platformz 🤖 | ${project.title}`,
      description: `Platformz 🤖 | ${project.description}`,
      icons: {
        icon: {
          url: "/favicon.ico",
          href: "/favicon.ico",
        },
      },
    };
  } catch {
    return {
      title: "Page not found",
      description: "Page not found",
      icons: {
        icon: {
          url: "/favicon.ico",
          href: "/favicon.ico",
        },
      },
    };
  }
}

export default Project;
