import { getMetaData } from "@/app/layout";
import { notFound } from "next/navigation";

export const metadata = getMetaData({
  name: "Home",
  description: "Home page platformz",
});

export default function Home() {
  notFound();
}