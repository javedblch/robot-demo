"use client";
export * from "./01-hero";
export * from "./02-text";
export * from "./03-grad";
export * from "./04-services";
export * from "./05-clients";
export * from "./06-portfolio";
export * from "./07-game";
export * from "./08-cards";
import { Screens } from "screens";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export function Home() {
  return (
    <main className="page">
      <Screens.ThreeScene />
      <Screens.Home.Hero description="Lorem Ipsum is simply dummy text of the printing and typesetting industry Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book." />
      <Screens.Home.Text />
      <Screens.Home.Grad />
      <Screens.Home.Services />
      <Screens.Home.Clients />
      <Screens.Home.Portfolio />
      <Screens.Home.Game
        onButtonClick={() => {
          /* TODO: implement button click handler */
          gsap.to(".three-shake", {
            scale: 1.03,
            duration: 0.2,
            repeat: 35,
            yoyo: true,
            ease: "sine.inOut",
          });
        }}
      />
      <Screens.Home.Cards />
    </main>
  );
}
