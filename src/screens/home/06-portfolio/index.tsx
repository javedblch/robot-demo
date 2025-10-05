"use client";
import clsx from "clsx";
import { FC } from "react";
import styles from "./index.module.scss";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
import Image from "next/image";
type IPortfolio = object;
import Link from "next/link";
import { dataProjects } from "@/data/dataLists";
import { chunkArray } from "utils/chunkArray";

export const Portfolio: FC<IPortfolio> = () => {
  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 2,
      },
      scrollTrigger: {
        trigger: `.${styles.Portfolio}`,
        start: "top+=25% bottom",
        end: "bottom bottom",
        toggleActions: "play none none none",
      },
    });

    tl.from(`.${styles.Portfolio} h2`, { xPercent: 100, opacity: 0 }, 0)
      .from(
        `.${styles.Portfolio} .description`,
        { xPercent: -100, opacity: 0 },
        0,
      )
      .from(
        `.${styles.before}`,
        { opacity: 0, duration: 8, ease: "back.out(1.7)" },
        0,
      );

    document.querySelectorAll(`.${styles.item}`).forEach((item, index) => {
      tl.from(
        item,
        { xPercent: index % 2 === 0 ? -100 : 100, opacity: 0 },
        0.25 * index,
      )
        .from(
          item.querySelector(`.${styles.name}`),
          { yPercent: -100, opacity: 0 },
          0.5 * index,
        )
        .from(
          item.querySelector(`.${styles.text}`),
          { yPercent: 100, opacity: 0 },
          0.5 * index,
        );
    });
  }, []);

  return (
    <section className={clsx(styles.Portfolio, "shake")}>
      <h2 className={clsx("title-2")}>Our Portfolio</h2>
      <p className="description">50+ Clients. 400+ Projects.</p>
      {chunkArray(dataProjects, 4).map((item, index) => (
        <div key={index} className={clsx(styles.items)}>
          {item?.length &&
            item.map((item, i) => (
              <Link href={item.link} key={i} className={clsx(styles.item)}>
                <Image
                  src={item.image}
                  alt={item.title}
                  width={400}
                  height={300}
                ></Image>
                <h3 className={clsx(styles.name)}>{item.title}</h3>
                <p className={clsx(styles.text)}>
                  {item.description.slice(0, 100)}
                </p>
              </Link>
            ))}
        </div>
      ))}
      <div className={clsx(styles.before)}></div>
    </section>
  );
};
