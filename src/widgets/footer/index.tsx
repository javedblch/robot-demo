import clsx from "clsx";
import { FC } from "react";
import styles from "./index.module.scss";
import { Paragraph } from "shared/components/Paragraph";
import Link from "next/link";
import { dataLists1, dataLists2, dataLists3 } from "@/data/dataLists";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useReferralForm } from "providers/referral-form-provider";

type IFooter = object;

export const Footer: FC<IFooter> = () => {
  const { open } = useReferralForm();

  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 1,
      },
      scrollTrigger: {
        trigger: `.${styles.Footer}`,
        start: "top center",
        toggleActions: "play none none none",
      },
    });

    tl.from(
      `.${styles.title}`,
      {
        y: -100,
        opacity: 0,
      },
      0,
    )
      .from(
        `.${styles.content}`,
        {
          y: 50,
          opacity: 0,
        },
        0.1,
      )
      .from(
        `.${styles.list} li`,
        {
          y: 50,
          opacity: 0,
          stagger: {
            from: "random",
            amount: 0.25,
          },
        },
        0.2,
      )
      .from(
        `.${styles.copyright} *`,
        {
          y: 50,
          opacity: 0,
        },
        0.3,
      )
      .fromTo(
        `.${styles.bottom}`,
        {
          boxShadow: "0 0 0 0 #2DA0FF",
        },
        { boxShadow: "0 0 60px -10px #2DA0FF" },
        1.2,
      );
  }, []);

  return (
    <footer className={clsx(styles.Footer)}>
      <button onClick={open} className={clsx(styles.title)}>
        let’s talk
      </button>
      <div className={clsx(styles.content)}>
        <Paragraph text="Whether you’re ready to begin your project or just have a question, we're here to help."></Paragraph>
        {dataLists3.length &&
          dataLists3.map((item, index) => (
            <Link
              key={index}
              href={item.link}
              target="_blank"
              className={clsx("brackets", styles.link)}
            >
              <span className="line-appearance hover-text-wrapper">
                <span className="hover-text" data-text={item.text}>
                  {item.text}
                </span>
              </span>
            </Link>
          ))}
      </div>
      <div className={clsx(styles.bottom)}>
        <ul className={clsx(styles.list)}>
          {dataLists1.length &&
            dataLists1.map((item, index) => (
              <li key={index}>
                <Link
                  className={clsx(styles.link, "line-appearance")}
                  href={item.link}
                >
                  {item.text}
                </Link>
              </li>
            ))}
        </ul>
        <ul className={clsx(styles.list)}>
          {dataLists2.length &&
            dataLists2.map((item, index) => (
              <li key={index}>
                <Link
                  className={clsx(styles.link, "line-appearance")}
                  href={item.link}
                >
                  {item.text}
                </Link>
              </li>
            ))}
        </ul>
      </div>
      <div className={clsx(styles.copyright)}>
        <span className="line-appearance">
          Copyright © {new Date().getFullYear()} | Designed by Dfrnc
        </span>
      </div>
    </footer>
  );
};
