/* eslint-disable @typescript-eslint/no-explicit-any */
import { Service } from "@/screens/service";
import type { Metadata } from "next";
import { dataServices } from "@/data/dataLists";

type CharProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: CharProps): Promise<Metadata> {
  try {
    const { slug } = await props.params;
    const service: any = dataServices.find(
      (service) => service.link.replace(/^\/services\//, "").trim() === slug,
    );
    return {
      title: `Platformz 🤖 | ${service.mainText}`,
      description: `Platformz 🤖 | ${service.mainText}`,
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

export default Service;
