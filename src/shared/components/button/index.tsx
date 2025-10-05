"use client";
import clsx from "clsx";
import { ComponentPropsWithoutRef, FC, PropsWithChildren } from "react";
import styles from "./index.module.scss";
import { FlyingParticles } from "shared/components/flying-particles";
import Link from "next/link";

export interface IButton
  extends Omit<ComponentPropsWithoutRef<"button">, "style"> {
  href?: string;
  className?: string;
  isBlueBtn?: boolean;
  isBlueBtnFull?: boolean;
  isSecondaryBtn?: boolean;
}

export const Button: FC<PropsWithChildren<IButton>> = ({
  children,
  className,
  href,
  isBlueBtn = false,
  isBlueBtnFull = false,
  isSecondaryBtn = false,
}) => {
  if (isBlueBtn) {
    return !href ? (
      <button
        className={clsx(
          styles.buttonBlue,
          className,
          "button",
          isBlueBtnFull && styles.full,
          isSecondaryBtn && styles.isSecondaryBtn,
        )}
      >
        <div className={clsx(styles.content)}>
          <span className={clsx(styles.text)}>
            {children}
            <div className={clsx(styles.hidden)}>{children}</div>
          </span>
        </div>
        <FlyingParticles color="#ffffff"></FlyingParticles>
      </button>
    ) : (
      <Link
        href={href}
        className={clsx(
          styles.buttonBlue,
          className,
          "button",
          isBlueBtnFull && styles.full,
          isSecondaryBtn && styles.isSecondaryBtn,
        )}
      >
        <FlyingParticles color="#ffffff"></FlyingParticles>
        <div className={clsx(styles.content)}>
          <span className={clsx(styles.text)}>
            {children}
            <div className={clsx(styles.hidden)}>{children}</div>
          </span>
        </div>
      </Link>
    );
  }
  return !href ? (
    <button className={clsx(styles.button, className, "button")}>
      <div className={clsx(styles.content)}>
        <span className={clsx(styles.text)}>
          {children}
          <div className={clsx(styles.hidden)}>{children}</div>
        </span>
      </div>
      <FlyingParticles color="#0080D0"></FlyingParticles>
    </button>
  ) : (
    <Link href={href} className={clsx(styles.button, className, "button")}>
      <FlyingParticles color="#0080D0"></FlyingParticles>
      <div className={clsx(styles.content)}>
        <span className={clsx(styles.text)}>
          {children}
          <div className={clsx(styles.hidden)}>{children}</div>
        </span>
      </div>
    </Link>
  );
};
