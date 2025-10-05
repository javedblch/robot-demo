"use client";
import clsx from "clsx";
import { FC } from "react";
import styles from "./index.module.scss";
import { Paragraph } from "shared/components/Paragraph";
import { useGSAP } from "@gsap/react";
import { Swiper, SwiperSlide } from "swiper/react";
type ICards = object;
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export const Cards: FC<ICards> = () => {
  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
        duration: 2,
      },
      scrollTrigger: {
        trigger: `.${styles.Cards}`,
        start: "top center",
        end: "bottom bottom",
        toggleActions: "play none none none",
      },
    });
    tl.from(`.${styles.top} h2`, { xPercent: 100, opacity: 0 }, 0)
      .from(`.${styles.top} p`, { xPercent: -100, opacity: 0 }, 0)
      .from(
        `.${styles.item}`,
        { yPercent: 100, opacity: 0, stagger: 0.25, rotate: 10, scale: 0 },
        0,
      );
  }, []);
  return (
    <section className={clsx(styles.Cards, "shake")}>
      <div className={clsx(styles.top)}>
        <h2 className="title-2">
          A collective of talents dedicated to innovation
        </h2>
        <Paragraph text="We collaborate with hundreds of expert developers and agencies worldwide to deliver the highest quality work at competitive offshore rates. "></Paragraph>
      </div>
      <Swiper
        slidesPerView={1}
        spaceBetween={10}
        className={clsx(styles.swiper)}
        breakpoints={{
          1024: {
            slidesPerView: 4,
          },
          768: {
            slidesPerView: 3,
          },
          640: {
            slidesPerView: 2,
          },
          320: {
            slidesPerView: 1,
          },
        }}
      >
        {new Array(10).fill(null).map((_, i) => (
          <SwiperSlide key={i}>
            <div className={clsx(styles.item)}></div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};
