"use client";
import clsx from "clsx";
import { FC } from "react";
import styles from "./index.module.scss";
import { Paragraph } from "shared/components/Paragraph";
type IHero = {
  title?: string;
  description?: string;
  isLittle?: boolean;
  isComing?: boolean;
};
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
import { Socials } from "shared/components/socials";

export const Hero: FC<IHero> = ({
  title = "Platformz",
  description = "",
  isLittle = false,
  isComing = false,
}) => {
  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 1,
      },
    });
    tl.to(
      `.${styles.Hero} h1`,
      {
        x: 0,
        opacity: 1,
      },
      0,
    )

      .to(
        `.${styles.Hero} p`,
        {
          y: 0,
          opacity: 1,
        },
        0,
      )

      .to(
        `.${styles.Hero} .icon img`,
        {
          scale: 1,
          stagger: {
            from: "end",
            amount: 0.5,
          },
        },
        0,
      )

      .from(
        `.${styles.scroll}`,
        {
          yPercent: 100,
          opacity: 0,
        },
        1,
      );

    const tl2 = gsap
      .timeline({
        scrollTrigger: {
          trigger: `.${styles.Hero}`,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      })
      .to(
        `.${styles.scrollBar} span`,
        {
          top: "75%",
        },
        0,
      );

    return () => {
      tl.kill();
      tl2.kill();
    };
  }, []);
  return (
    <section className={clsx(styles.Hero, "shake", isLittle && styles.little)}>
      <div className={clsx(styles.container)}>
        <h1>{title}</h1>
        <Paragraph includeChars={false} text={description} />
        {!isComing && <span className={styles.scroll}>just scrolling</span>}
        <Socials zero />
        {!isComing && (
          <div className={styles.scrollBar}>
            <span></span>
          </div>
        )}
      </div>
    </section>
  );
};
