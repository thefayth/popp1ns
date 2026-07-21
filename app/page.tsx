import type { Metadata } from "next";
import atlasJson from "@/public/data/atlas-public.json";
import { AtlasApp } from "./AtlasApp";
import type { AtlasGraph } from "@/lib/atlas";

export const metadata: Metadata = {
  title: "POPP1NS — Faith's Endless Project Atlas",
  description:
    "A source-backed world of Faith Cheltenham's projects, Codex activity, websites, and collaboration paths.",
};

export default function Home() {
  return <AtlasApp atlas={atlasJson as unknown as AtlasGraph} />;
}
