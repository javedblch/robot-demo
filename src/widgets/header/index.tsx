import clsx from "clsx";
import { FC, useEffect, useState, useRef } from "react";
import styles from "./index.module.scss";
import Link from "next/link";
type IHeader = object;
import { Chars } from "utils/chars";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
import { dataLists0 } from "@/data/dataLists";
import { Blur } from "shared/components/blur";
import { usePathname } from "next/navigation";
import { Button } from "shared/components/button";

export const Header: FC<IHeader> = () => {
  const [active, setActive] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const isComing = pathname === "/coming-soon";

  useEffect(() => {
    setActive(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Проверяем, что клик не внутри хедера и не внутри мобильного меню
      if (
        active &&
        headerRef.current &&
        mobileMenuRef.current &&
        !headerRef.current.contains(target) &&
        !mobileMenuRef.current.contains(target)
      ) {
        setActive(false);
      }
    };

    // Добавляем слушатель только если меню активно
    if (active) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    // Очистка слушателя
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [active]);

  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 1,
      },
    });
    tl.from(
      `.${styles.logo} .char`,
      { x: 20, y: 10, opacity: 0, stagger: 0.1 },
      0,
    ).from(`.${styles.aside}`, { y: 20, opacity: 0 }, 0);
  }, []);

  return (
    <>
      <header ref={headerRef} className={clsx(styles.Header, "shake")}>
        <Link href="/" className={clsx(styles.logo)}>
          <Chars str="platformz"></Chars>
        </Link>
        <div className={clsx(styles.aside)}>
          <button className={clsx(styles.link)}>
            let&apos;s work together
          </button>
          {!isComing && (
            <>
              <span className={clsx(styles.divider)}></span>
              <button
                onClick={() => setActive(!active)}
                className={clsx(
                  styles.menu,
                  "brackets",
                  active && styles.active,
                  "hover-text-wrapper",
                )}
              >
                <span className="hover-text" data-text="menu">
                  menu
                </span>
              </button>
            </>
          )}
        </div>
      </header>
      <div
        ref={mobileMenuRef}
        className={clsx(styles.mobileMenu, active && styles.active)}
      >
        <Blur isAnimation className={clsx(styles.blur1)} isBorder isBorderHover>
          <ul>
            {dataLists0.map((item, i) => (
              <li key={i}>
                <Link
                  className={clsx(
                    pathname === item.link && styles.activeLink,
                    "hover-text-wrapper",
                  )}
                  href={item.link}
                >
                  <span className={"hover-text"} data-text={item.text}>
                    {item.text}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Blur>
        <Blur isAnimation className={clsx(styles.blur2)} isBorder isBorderHover>
          <h3>Get a quote</h3>
          <Button href="/contact" isBlueBtn isBlueBtnFull>
            go to page
          </Button>
        </Blur>
        <Blur isAnimation className={clsx(styles.blur3)} isBorder isBorderHover>
          <Link href="/playground">
            <span className={styles.playground}>playground</span>
          </Link>
        </Blur>
      </div>
    </>
  );
};
