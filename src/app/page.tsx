import { Content } from "@/components/Content";
import { Stage } from "@/components/Stage";
import glyphs from "@/lib/glyphs.json";
import { opening } from "@/lib/hero";

export default function Home() {
  return (
    <main>
      <a className="skip" href="#who">skip the road, meet the team</a>
      <Stage>
        {/* puts the opening in position before the first paint, long before the road has loaded */}
        <script dangerouslySetInnerHTML={{ __html: opening(glyphs.wide.h, glyphs.tall.h) }} />
      </Stage>
      <Content />
    </main>
  );
}
