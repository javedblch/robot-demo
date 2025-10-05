"use client";

import clsx from "clsx";
import styles from "./index.module.scss";
import Link from "next/link";

export default function ProjectCard({ project }) {
  return (
    <Link href={project.link} className={styles.projectCard}>
      <img src={project.image} alt={project.title} />
      <div className={clsx(styles["project-info"])}>
        <span className={clsx(styles.title)}>{project.title}</span>
        <span className={clsx(styles.description)}>{project.description}</span>
      </div>
    </Link>
  );
}
