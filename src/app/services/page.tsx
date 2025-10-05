import { Services } from "@/screens/services";
import { getMetaData } from "@/app/layout";

export const metadata = getMetaData({
  name: "Services",
  description: "Services page platformz",
});

export default function Page() {
  return (
    <main className="page">
      <Services />
    </main>
  );
}
