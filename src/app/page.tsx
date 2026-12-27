import { Content } from "@/components/Content";
import { Stage } from "@/components/Stage";

export default function Home() {
  return (
    <main>
      <a className="skip" href="#who">skip the road, meet the team</a>
      <Stage />
      <Content />
    </main>
  );
}
