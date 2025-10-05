import clsx from "clsx";
import styles from "./index.module.scss";
import { FC } from "react";
import Image from "next/image";
import gmail from "./Gmail.svg";
import facebook from "./Facebook.svg";
import instagram from "./Instagram.svg";
import youtube from "./YouTube.svg";

interface Props {
  zero?: boolean;
  className?: string;
}

const data = [
  {
    icon: gmail,
    href: "#",
    type: "gmail",
  },
  {
    icon: facebook,
    href: "#",
    type: "facebook",
  },
  {
    icon: instagram,
    href: "#",
    type: "instagram",
  },
  {
    icon: youtube,
    href: "#",
    type: "youtube",
  },
];

export const Socials: FC<Props> = ({ zero, className }) => {
  return (
    <ul className={clsx(styles.socials, className)}>
      {data?.length &&
        data.map((item, i) => (
          <li key={i}>
            <a href={item.href} className={clsx("icon")}>
              <Image
                className={clsx(zero && styles.zero)}
                src={item.icon}
                alt={item.type}
              ></Image>
            </a>
          </li>
        ))}
    </ul>
  );
};
