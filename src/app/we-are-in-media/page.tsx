import { WeAreInMedia } from "@/screens/we-are-in-media";
import { getMetaData } from "@/app/layout";

export const metadata = getMetaData({
  name: "We are in media",
  description: "We are in media page platformz",
});

export default function Page() {
  return (
    <main className="page">
      <WeAreInMedia />
    </main>
  );
}
