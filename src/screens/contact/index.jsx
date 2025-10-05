"use client";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "shared/components/button";
import clsx from "clsx";
import styles from "./styles.module.scss";
import { Blur } from "shared/components/blur";
import { useState, Suspense, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import styleScene from "@/shared/components/ThreeScene/style.module.scss";
import { useResponsiveFov } from "@/hooks/use-responsive-fov";
import NebulaV2 from "@/shared/components/ThreeScene/Nebula/v2";
import gsap from "gsap";
import MovingLightV2 from "@/shared/components/ThreeScene/MovingLight/v2";
import CursorTrail from "@/shared/components/ThreeScene/CursorTrail";
import { DecryptedText } from "shared/components/DecryptedText";

const contactFormSchema = z.object({
  firstName: z.string().min(1, "First name is required."),
  lastName: z.string().min(1, "Last name is required."),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      /^[\d\s\+\-\(\)]+$/,
      "Phone number can only contain digits, spaces, +, -, ( ).",
    ),
  emailAddress: z
    .string()
    .min(1, "Email is required.")
    .email("Email is invalid."),

  businessName: z.string().min(1, "Business name is required."),
  location: z.string().min(1, "Location is required."),
  existingWebsite: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val ||
        /^(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})$/gi.test(
          val,
        ),
      "Please enter a valid URL.",
    ),

  services: z.array(z.string()).min(1, "Please select at least one service."),

  projectDescription: z
    .string()
    .min(10, "Project description must be at least 10 characters long."),

  idealTimeline: z.string().optional(),
  approximateBudget: z.string().optional(),

  howDidYouHear: z.string().min(1, "Please select how you heard about us."),
});

const serviceOptions = [
  { value: "industrial-design", label: "Industrial design" },
  { value: "retail-fulfillment", label: "Retail fulfillment" },
  { value: "contract-manufacturing", label: "Contract manufacturing" },
  { value: "shipping-logistics", label: "Shipping and logistics" },
  { value: "branding-marketing", label: "Branding and marketing" },
  { value: "shipping-logistics-2", label: "Shipping and logistics" },
  { value: "3d-animation", label: "3d and 4d animation" },
  { value: "infrastructure-management", label: "Infrastructure management" },
  { value: "ai-store-management", label: "AI store management" },
];

const howDidYouHearOptions = [
  { value: "referral", label: "Referral from friend or colleague" },
  { value: "found-site", label: "Found site from one of our sites" },
  { value: "social-media", label: "Social media" },
  { value: "search-engine", label: "Search engine (e.g. google, bing)" },
  { value: "online-advertising", label: "Online advertising (e.g. adwords)" },
  { value: "traditional-advertising", label: "Traditional advertising" },
  { value: "email-newsletter", label: "Email or newsletter" },
  { value: "other", label: "Other" },
];

export function Contact() {
  const fov = useResponsiveFov();
  const group = useRef();

  const ambient = {
    color: "#5500aa",
    intensity: 50,
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    getValues,
    trigger,
  } = useForm({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      services: [],
      howDidYouHear: "",
    },
  });

  const [final, setFinal] = useState(false);

  const onSubmit = async (data) => {
    console.log("Form submitted:", data);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setFinal(true);
  };

  const handleServiceChange = async (serviceValue, checked) => {
    const currentServices = getValues("services") || [];
    if (checked) {
      setValue("services", [...currentServices, serviceValue]);
    } else {
      setValue(
        "services",
        currentServices.filter((s) => s !== serviceValue),
      );
    }
    await trigger("services");
  };

  useEffect(() => {
    if (final) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      const tl = gsap.timeline({
        defaults: {
          ease: "power1.out",
          duration: 1,
        },
      });
      if (group.current) {
        tl.to(
          group.current.scale,
          {
            x: 1,
            y: 1,
            z: 1,
          },
          0,
        );
      }
      if (document.querySelector(`.${styles.final}`)) {
        tl.to(
          `.${styles.final}`,
          {
            opacity: 1,
            pointerEvents: "all",
          },
          0,
        );
      }
    }
  }, [final]);

  return (
    <section className={clsx(styles.section, final && styles.finalSection)}>
      <Canvas
        camera={{ position: [0, 0, 30], fov }}
        className={clsx(styleScene.scene, styles.canvas)}
      >
        <ambientLight color={ambient.color} intensity={ambient.intensity} />
        <MovingLightV2 />
        <Suspense fallback={null}>
          <directionalLight position={[5, 10, 5]} intensity={1} />
          <group ref={group} scale={0}>
            <NebulaV2
              enableMouse={true}
              enableSway={false}
              autoExplosion={true}
              disableScrollExplosion={true}
              triggerExplosion={final}
            />
          </group>
        </Suspense>
        <CursorTrail />
      </Canvas>
      <div className={clsx(styles.final, final && styles.visibleFinal)}>
        <h1 className={clsx(styles.title)}>Reply received!</h1>
        <h2 className={clsx(styles.subtitle_big)}>We will contact you</h2>
        <Button
          className={clsx(styles.button)}
          href="/"
          isBlueBtn
          isSecondaryBtn
        >
          Go to home
        </Button>
      </div>
      {!final && (
        <>
          <h1 className={clsx(styles.title)}>Get a quote</h1>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className={clsx(styles.part)}>
              <h2 className={clsx(styles.subtitle)}>
                first let&apos;s get acquainted
              </h2>
              <div className={clsx(styles.grid)}>
                <div className={clsx(styles.field)}>
                  <label htmlFor="firstName">first name</label>
                  <input
                    id="firstName"
                    type="text"
                    placeholder="first name"
                    autoComplete="given-name"
                    {...register("firstName")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.firstName,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.firstName}
                      text={
                        errors.firstName?.message || "First name is required."
                      }
                    />
                  </span>
                </div>

                <div className={clsx(styles.field)}>
                  <label htmlFor="lastName">last name</label>
                  <input
                    id="lastName"
                    type="text"
                    placeholder="last name"
                    autoComplete="family-name"
                    {...register("lastName")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.lastName,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.lastName}
                      text={
                        errors.lastName?.message || "Last name is required."
                      }
                    />
                  </span>
                </div>

                <div className={clsx(styles.field)}>
                  <label htmlFor="phoneNumber">phone number</label>
                  <input
                    id="phoneNumber"
                    type="tel"
                    placeholder="+4хххх хххх ххх"
                    autoComplete="tel"
                    {...register("phoneNumber")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.phoneNumber,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.phoneNumber}
                      text={
                        errors.phoneNumber?.message ||
                        "Phone number is required"
                      }
                    />
                  </span>
                </div>

                <div className={clsx(styles.field)}>
                  <label htmlFor="emailAddress">email address</label>
                  <input
                    id="emailAddress"
                    type="email"
                    placeholder="email address"
                    autoComplete="email"
                    {...register("emailAddress")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.emailAddress,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.emailAddress}
                      text={
                        errors.emailAddress?.message || "Email is required."
                      }
                    />
                  </span>
                </div>
              </div>
            </div>

            <div className={clsx(styles.part)}>
              <h2 className={clsx(styles.subtitle)}>
                tell us about your business
              </h2>

              <div className={clsx(styles.grid)}>
                <div className={clsx(styles.field, styles.full)}>
                  <label htmlFor="businessName">
                    what is your business name?
                  </label>
                  <input
                    id="businessName"
                    type="text"
                    placeholder="business name"
                    autoComplete="organization"
                    {...register("businessName")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.businessName,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.businessName}
                      text={
                        errors.businessName?.message ||
                        "Business name is required."
                      }
                    />
                  </span>
                </div>
                <div className={clsx(styles.field)}>
                  <label htmlFor="location">where are you based?</label>
                  <input
                    id="location"
                    type="text"
                    placeholder="location"
                    autoComplete="address-level2"
                    {...register("location")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.location,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.location}
                      text={errors.location?.message || "Location is required."}
                    />
                  </span>
                </div>
                <div className={clsx(styles.field)}>
                  <label htmlFor="existingWebsite">
                    do you have an existing website?
                  </label>
                  <input
                    id="existingWebsite"
                    type="text"
                    placeholder="website"
                    autoComplete="url"
                    {...register("existingWebsite")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.existingWebsite,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.existingWebsite}
                      text={
                        errors.existingWebsite?.message ||
                        "Please enter a valid URL."
                      }
                    />
                  </span>
                </div>
              </div>
            </div>

            <div className={clsx(styles.part)}>
              <h2>now let&apos;s get to the nitty-gritty!</h2>

              <div className={clsx(styles.radio_checkboxes)}>
                {serviceOptions.length &&
                  serviceOptions?.map(({ value, label }) => (
                    <div
                      key={value}
                      className={clsx(styles.radio_checkboxes_item)}
                    >
                      <input
                        type="checkbox"
                        id={value}
                        onChange={(e) =>
                          handleServiceChange(value, e.target.checked)
                        }
                      />
                      <label htmlFor={value}>{label}</label>
                    </div>
                  ))}
              </div>

              <span
                className={clsx(styles.errors, {
                  [styles.visible]: errors.services,
                })}
              >
                <DecryptedText
                  trigger={errors.services}
                  text={
                    errors.services?.message ||
                    "Please select at least one service."
                  }
                />
              </span>
            </div>

            <div className={clsx(styles.part)}>
              <div className={clsx(styles.grid)}>
                <div className={clsx(styles.field, styles.full)}>
                  <label htmlFor="projectDescription">
                    please describe the main purpose and primary goals of your
                    project.
                  </label>
                  <textarea
                    id="projectDescription"
                    placeholder="Project description..."
                    {...register("projectDescription")}
                  />
                  <span
                    className={clsx(styles.errors, {
                      [styles.visible]: errors.projectDescription,
                    })}
                  >
                    <DecryptedText
                      trigger={errors.projectDescription}
                      text={
                        errors.projectDescription?.message ||
                        "Project description must be at least 10 characters long."
                      }
                    />
                  </span>
                </div>
                <div className={clsx(styles.field)}>
                  <label htmlFor="idealTimeline">
                    do you have an ideal timeline?
                  </label>
                  <input
                    id="idealTimeline"
                    type="text"
                    placeholder="Timeline"
                    {...register("idealTimeline")}
                  />
                </div>
                <div className={clsx(styles.field)}>
                  <label htmlFor="approximateBudget">
                    what is your approximate budget?
                  </label>
                  <input
                    id="approximateBudget"
                    type="text"
                    placeholder="Budget"
                    {...register("approximateBudget")}
                  />
                </div>
              </div>
            </div>

            <div className={clsx(styles.part)}>
              <h2>how did you hear about us?</h2>

              <div className={clsx(styles.radio_checkboxes)}>
                {howDidYouHearOptions.map(({ value, label }) => (
                  <div
                    key={value}
                    className={clsx(styles.radio_checkboxes_item)}
                  >
                    <input
                      type="radio"
                      id={value}
                      value={value}
                      {...register("howDidYouHear")}
                    />
                    <label htmlFor={value}>{label}</label>
                  </div>
                ))}
              </div>
              <span
                className={clsx(styles.errors, {
                  [styles.visible]: errors.howDidYouHear,
                })}
              >
                <DecryptedText
                  trigger={errors.howDidYouHear}
                  text={
                    errors.howDidYouHear?.message ||
                    "Please select how you heard about us."
                  }
                />
              </span>
            </div>

            <Button
              disabled={isSubmitting}
              type="submit"
              isBlueBtn
              isSecondaryBtn
              className={clsx(styles.isSubmittingBtn)}
            >
              {isSubmitting ? "Sending..." : "I want a website."}
            </Button>
          </form>

          <Blur isAnimation className={clsx(styles.blur)} />
        </>
      )}
    </section>
  );
}
