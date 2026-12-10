
import type { ReactNode } from "react";

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  sideContent: ReactNode;
  mobileFooter?: ReactNode;
}

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  sideContent,
  mobileFooter,
}: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F4FA] px-4 py-5 transition-colors duration-300 dark:bg-[#201E2C] sm:px-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_15px_50px_rgba(35,30,55,0.09)] dark:border-slate-700/60 dark:bg-[#252331] dark:shadow-[0_15px_50px_rgba(0,0,0,0.2)] lg:min-h-[550px] lg:grid-cols-[0.85fr_1.15fr]">

        {/* Purple welcome panel */}
        <section className="hidden flex-col justify-between bg-[#8271B8] px-9 py-10 text-white lg:flex xl:px-11">

          {/* Brand */}
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
                Origyn<span className="text-[#DED6F4]">.</span>
            </h2>

            <p className="mt-1 text-xs tracking-wide text-white/65">
              Assignment Integrity Platform
            </p>
          </div>

          {/* Welcome content */}
          <div className="flex flex-col items-center text-center">
            {sideContent}
          </div>

          {/* Intentional empty space for balanced layout */}
          <div aria-hidden="true" />
        </section>

        {/* White registration panel */}
        <section className="flex items-center justify-center px-6 py-9 sm:px-10 lg:px-12">
          <div className="w-full max-w-[390px]">

            {/* Mobile branding */}
            <div className="mb-8 lg:hidden">
              <h2 className="text-lg font-semibold tracking-tight text-[#8271B8] dark:text-[#B7A8EB]">
                Origyn<span className="text-[#B7A8EB]">.</span>
              </h2>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Assignment Integrity Platform
              </p>
            </div>

            {/* Form heading */}
            <div className="mb-7">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8271B8] dark:text-[#B7A8EB]">
                {eyebrow}
              </p>

              <h1 className="text-[28px] font-semibold tracking-tight text-slate-900 dark:text-white">
                {title}
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                {description}
              </p>
            </div>

            {children}

            {/* Mobile sign-in link */}
            {mobileFooter && (
              <div className="mt-7 text-center lg:hidden">
                {mobileFooter}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
