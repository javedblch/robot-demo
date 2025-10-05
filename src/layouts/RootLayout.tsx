"use client";
import { FC, PropsWithChildren } from "react";
import { Footer } from "widgets/footer";
import { Header } from "widgets/header";
import { useFadeInByClass } from "@/hooks/use-fade-in-by-class";
import stylesHeader from "@/widgets/header/index.module.scss";
import stylesFooter from "@/widgets/footer/index.module.scss";
import { ReferralFormProvider } from "providers/referral-form-provider";
import style from "./style.module.scss";

type IRootLayout = object;

export const RootLayout: FC<PropsWithChildren<IRootLayout>> = ({
  children,
}) => {
  useFadeInByClass([stylesHeader.Header, stylesFooter.Footer], true);
  return (
    <ReferralFormProvider>
      <div className={style.wrapper}>
        <Header />
        {children}
      </div>
      <Footer />
    </ReferralFormProvider>
  );
};
