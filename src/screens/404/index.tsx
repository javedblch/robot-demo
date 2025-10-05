import clsx from "clsx";
import { FC } from "react";
import styles from "./index.module.scss";
import { Squares } from "shared/components/squares";
type IPage404 = object;

export const Page404: FC<IPage404> = () => {
  return (
    <section className={clsx(styles.Page404)}>
      <h1>Page not found, 404</h1>
      <Squares
        speed={0.25}
        squareSize={40}
        direction="diagonal"
        borderColor="#3F65FD"
        hoverFillColor="#3F65FD"
        className={styles.canvas}
      />
    </section>
  );
};
