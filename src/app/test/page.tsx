import { getMetaData } from "@/app/layout";

export const metadata = getMetaData({
  name: "Test",
  description: "Test page platformz",
});

export default function Page() {
  return <main className="page"></main>;
}
