import { OurProgress } from "@/screens/our-progress";
import { getMetaData } from "@/app/layout";

export const metadata = getMetaData({
  name: "Our progress",
  description: "Our progress page platformz",
});

export default function Page() {
  return (
    <main className="page">
      <OurProgress />
    </main>
  );
}
