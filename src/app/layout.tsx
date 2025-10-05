import clsx from "clsx";
import type { Metadata } from "next";
import { RootLayout } from "layouts/RootLayout";
import "swiper/css";
import "styles/index.scss";
import { fonts } from "./fonts";
import { ScrollRestoration } from "./ScrollRestoration";

export const getMetaData = ({
  name,
  description,
}: {
  name?: string;
  description: string;
}): Metadata => {
  return {
    title: name ? `Platformz 🤖 | ${name}` : "Platformz 🤖",
    description: description,
    icons: {
      icon: {
        url: "/favicon.ico",
        href: "/favicon.ico",
      },
    },
  };
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body className={clsx(fonts.map((font) => font.variable))}>
        <ScrollRestoration />
        <RootLayout>{children}</RootLayout>
      </body>
    </html>
  );
}
