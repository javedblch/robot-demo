import { getMetaData } from "@/app/layout";
import { About } from "@/screens/about/index.new";

export const metadata = getMetaData({
  name: "About",
  description: "About page platformz",
});

export default function Page() {
  return (
    <main className="page">
      <About />
    </main>
  );
}
