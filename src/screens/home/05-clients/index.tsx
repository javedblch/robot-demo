"use client";
import clsx from "clsx";
import { FC } from "react";
import styles from "./index.module.scss";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
import { dataLogos } from "./data/dataItems";
import Image from "next/image";
type IClients = object;

export const Clients: FC<IClients> = () => {
  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 2,
      },
      scrollTrigger: {
        trigger: `.${styles.Clients}`,
        start: "center center",
        end: "bottom bottom",
        toggleActions: "play none none none",
      },
    });

    tl.from(
      `.${styles.items} img`,
      { yPercent: 100, opacity: 0, stagger: 0.1 },
      0,
    )
      .from(`.${styles.Clients} h2`, { xPercent: 100, opacity: 0 }, 0)
      .from(
        `.${styles.Clients} .description`,
        { xPercent: -100, opacity: 0 },
        0,
      );
  }, []);
  return (
    <section className={clsx(styles.Clients, "shake")}>
      <h2 className={clsx("title-2")}>Our clients</h2>
      <p className="description">20+ Years. 50+ Clients. 400+ Projects.</p>
      <div className={clsx(styles.items)}>
        {dataLogos?.length &&
          dataLogos.map((item, index) => (
            <Image
              key={index}
              src={item.image}
              alt={item.alt}
              width={100}
              height={100}
            ></Image>
          ))}
      </div>
    </section>
  );
};
