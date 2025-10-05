"use client";

import { Suspense } from "react";
import ModelFBO from "@/shared/components/ThreeScene/Experience/ModelFBO";

export default function Experience({
  assetPath = "/assets/about/Nikamal.png",
  opacity = 1,
}: {
  assetPath?: string;
  opacity?: number;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <ModelFBO src={assetPath} opacity={opacity} />
      </Suspense>
    </>
  );
}
