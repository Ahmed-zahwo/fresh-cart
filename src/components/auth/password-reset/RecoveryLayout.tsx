import type { ReactNode } from "react";
import { CircleCheck, Lock, Mail, ShieldCheck } from "lucide-react";

import RecoveryStepIndicator from "./RecoveryStepIndicator";

const trustItems = [
  { label: "Email Verification", icon: CircleCheck },
  { label: "Secure Reset", icon: ShieldCheck },
  { label: "Encrypted", icon: Lock },
];

type Props = {
  title: string;
  subtitle: string;
  currentStep: 1 | 2 | 3;
  children: ReactNode;
};

export default function RecoveryLayout({
  title,
  subtitle,
  currentStep,
  children,
}: Props) {
  return (
    <main className="flex-1 bg-[#f9fafb] px-4 py-6 md:bg-white md:px-6 md:py-8 lg:px-8 lg:py-12">
      <div className="mx-auto grid w-full max-w-[1280px] items-start gap-8 md:grid-cols-2 md:gap-6 lg:gap-10">
        <section
          aria-label="Password reset information"
          className="hidden md:flex md:flex-col"
        >
          <div className="relative h-[300px] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#f2fcf6] via-[#f8fdfa] to-white lg:h-[360px]">
            <span
              aria-hidden="true"
              className="absolute left-[6%] top-[8%] h-16 w-16 rounded-full bg-[#e9f9ef] lg:h-24 lg:w-24"
            />
            <span
              aria-hidden="true"
              className="absolute right-[10%] top-[6%] h-12 w-12 rounded-full bg-[#eefaf3] lg:h-20 lg:w-20"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[5%] right-[16%] h-20 w-20 rounded-full bg-[#eaf9f0] lg:h-28 lg:w-28"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[18%] left-[16%] h-10 w-10 rounded-full bg-[#eefaf3]"
            />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-[190px] w-[190px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8f8ee]/70 lg:h-[260px] lg:w-[260px]"
            />

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="relative flex items-center justify-center">
                <div className="flex h-[100px] w-[100px] items-center justify-center rounded-[22px] bg-white shadow-[0_18px_40px_rgba(22,163,74,0.16)] lg:h-[132px] lg:w-[132px] lg:rounded-[28px]">
                  <Lock
                    size={44}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="text-primary lg:h-14 lg:w-14"
                  />
                </div>

                <div className="absolute -left-[76px] top-1/2 flex h-14 w-14 -translate-y-[70%] items-center justify-center rounded-2xl bg-white shadow-[0_12px_28px_rgba(15,23,42,0.12)] lg:-left-[100px] lg:h-[68px] lg:w-[68px] lg:rounded-[20px]">
                  <Mail
                    size={22}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="text-primary lg:h-7 lg:w-7"
                  />
                </div>

                <div className="absolute -right-[76px] top-1/2 flex h-14 w-14 -translate-y-[55%] items-center justify-center rounded-2xl bg-white shadow-[0_12px_28px_rgba(15,23,42,0.12)] lg:-right-[100px] lg:h-[68px] lg:w-[68px] lg:rounded-[20px]">
                  <ShieldCheck
                    size={22}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="text-primary lg:h-7 lg:w-7"
                  />
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute bottom-[14%] left-1/2 flex -translate-x-1/2 items-center gap-2.5"
            >
              <span className="h-2 w-2 rounded-full bg-primary" />
              <span className="h-2 w-2 rounded-full bg-primary" />
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            </div>
          </div>

          <h2 className="mt-6 text-center text-[26px] font-bold leading-tight text-[#1f2937] lg:mt-8 lg:text-[30px]">
            Reset Your Password
          </h2>

          <p className="mx-auto mt-3 max-w-[560px] text-center text-sm leading-6 text-[#4b5563] lg:mt-4 lg:text-base lg:leading-7">
            Don&apos;t worry, it happens to the best of us. We&apos;ll help you
            get back into your account in no time.
          </p>

          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[13px] font-medium text-[#4b5563] lg:mt-6 lg:gap-x-8 lg:text-sm">
            {trustItems.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="text-primary"
                />
                {label}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto flex w-full max-w-[656px] flex-col rounded-2xl border border-[#eef1f4] bg-white px-6 py-8 shadow-[0_16px_50px_rgba(15,23,42,0.07)] sm:px-10 sm:py-10 md:mx-0 md:h-full md:max-w-none lg:px-[64px] lg:py-12">
          <div
            aria-label="FreshCart"
            className="text-center text-[26px] font-bold leading-none tracking-tight text-[#111827] lg:text-[28px]"
          >
            <span className="text-primary">Fresh</span>
            <span>Cart</span>
          </div>

          <header className="mt-5 text-center lg:mt-6">
            <h1 className="text-[24px] font-bold leading-tight text-[#111827] sm:text-[26px]">
              {title}
            </h1>

            <p className="mx-auto mt-2 max-w-[480px] text-sm leading-6 text-[#6b7280] lg:text-[15px]">
              {subtitle}
            </p>
          </header>

          <div className="mt-6 lg:mt-7">
            <RecoveryStepIndicator currentStep={currentStep} />
          </div>

          <div className="mt-7 lg:mt-8">{children}</div>
        </section>
      </div>
    </main>
  );
}
