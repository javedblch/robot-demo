/* eslint-disable @typescript-eslint/no-explicit-any */
export * from "./01-single";
import { Single } from "./01-single";
import { Screens } from "screens";
import { dataServices } from "@/data/dataLists";
import { redirect } from "next/navigation";

type CharProps = {
  params: Promise<{ slug: string }>;
};

export async function Service(props: CharProps) {
  const { slug } = await props.params;
  const service: any = dataServices.find(
    (service) => service.link.replace(/^\/services\//, "").trim() === slug,
  );
  if (!service) {
    return redirect("/services");
  }
  const nextService: any =
    dataServices.find(
      (s) =>
        Number(s.id.replace(/^s/, "")) ===
        Number(service.id.replace(/^s/, "")) + 1,
    ) || dataServices[0];

  return (
    <main className="page">
      <Screens.Home.Hero isLittle title={service.mainText} />
      <Single service={service} nextService={nextService} />
    </main>
  );
}
