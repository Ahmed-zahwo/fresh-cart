import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  Lock,
  ShieldCheck,
  Star,
  Truck,
  Users,
} from "lucide-react";

import LoginForm from "@/components/auth/LoginForm";
import GuestOnlyGuard from "@/components/auth/GuestOnlyGuard";

const benefits = [
  { label: "Free Delivery", icon: Truck },
  { label: "Secure Payment", icon: ShieldCheck },
  { label: "24/7 Support", icon: Clock },
];

function FreshCartWordmark() {
  return (
    <div
      aria-label="FreshCart"
      className="text-center text-[26px] font-bold leading-none tracking-tight text-[#111827] lg:text-[28px]"
    >
      <span className="text-primary">Fresh</span>
      <span>Cart</span>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4.5 w-4.5">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.02c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27V6.64H1.29A11.99 11.99 0 0 0 0 12c0 1.94.47 3.77 1.29 5.36l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.64l3.98 3.09C6.22 6.88 8.87 4.77 12 4.77z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4.5 w-4.5">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        fill="#ffffff"
        d="M16.67 15.47l.53-3.47h-3.33V9.75c0-.95.47-1.88 1.96-1.88h1.52V4.92s-1.38-.24-2.7-.24c-2.75 0-4.55 1.67-4.55 4.69v2.63H7.05v3.47h3.05V23a12.1 12.1 0 0 0 3.72 0v-7.53h2.85z"
      />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <GuestOnlyGuard>
    <main className="flex-1 bg-[#f9fafb] px-6 py-2 sm:px-6 md:bg-white md:px-4 md:py-4 lg:bg-[linear-gradient(to_right,#ffffff_50%,#f9fafb_50%)] lg:px-4 lg:py-4">
      <div className="mx-auto grid w-full max-w-7xl items-start gap-8 md:grid-cols-2 md:gap-6 lg:grid-cols-2 lg:gap-10">
        <section className="hidden md:flex md:flex-col md:items-center md:justify-center md:self-center lg:flex lg:flex-col lg:items-center lg:justify-center lg:self-center">
          <div className="w-full max-w-150.5 overflow-hidden rounded-xl bg-white shadow-[0_16px_40px_rgba(15,23,42,0.10)]">
            <Image
              src="/images/login-grocery-cart.png"
              alt="Shopping cart filled with fresh vegetables"
              width={602}
              height={390}
              className="h-auto w-full"
            />
          </div>

          <h2 className="mt-8 max-w-150 text-center text-[30px] font-bold leading-tight text-[#111827] md:mt-6 md:text-[26px] lg:mt-8 lg:text-[30px]">
            FreshCart - Your One-Stop Shop for Fresh Products
          </h2>

          <p className="mt-4 max-w-145 text-center text-base leading-7 text-[#4b5563] md:mt-3 md:text-sm lg:mt-4 lg:text-base">
            Join thousands of happy customers who trust FreshCart for their
            daily grocery needs
          </p>

          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm font-medium text-[#4b5563] md:mt-5 md:gap-x-5 lg:mt-7 lg:gap-x-7">
            {benefits.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon size={17} className="text-primary" />
                {label}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-100 md:mx-0 md:max-w-none lg:mx-0 lg:max-w-none">
          <div className="rounded-2xl bg-white px-7 py-9 shadow-[0_12px_40px_rgba(15,23,42,0.08)] sm:px-8 md:px-7 md:py-8 lg:px-12 lg:py-10">
            <FreshCartWordmark />

            <header className="mt-6 text-center">
              <h1 className="text-2xl font-bold leading-tight text-[#111827] lg:text-[26px]">
                Welcome Back!
              </h1>

              <p className="mx-auto mt-2 max-w-90 text-sm leading-6 text-[#6b7280] lg:text-[15px]">
                Sign in to continue your fresh shopping experience
              </p>
            </header>

            <div className="mt-8 grid gap-3.5 lg:mt-9">
              <button
                type="button"
                disabled
                title="Google sign-in is coming soon"
                className="flex h-12 items-center justify-center gap-2.5 rounded-lg border border-[#e5e7eb] bg-white text-sm font-semibold text-[#374151] disabled:cursor-not-allowed lg:h-12.5"
              >
                <GoogleIcon />
                Continue with Google
              </button>

              <button
                type="button"
                disabled
                title="Facebook sign-in is coming soon"
                className="flex h-12 items-center justify-center gap-2.5 rounded-lg border border-[#e5e7eb] bg-white text-sm font-semibold text-[#374151] disabled:cursor-not-allowed lg:h-12.5"
              >
                <FacebookIcon />
                Continue with Facebook
              </button>
            </div>

            <div className="my-7 flex items-center gap-4">
              <span className="h-px flex-1 bg-[#e5e7eb]" />
              <span className="whitespace-nowrap text-[10px] font-medium tracking-[0.08em] text-[#9ca3af] sm:text-[11px]">
                OR CONTINUE WITH EMAIL
              </span>
              <span className="h-px flex-1 bg-[#e5e7eb]" />
            </div>

            <LoginForm />

            <div className="mt-8 border-t border-[#f1f5f9] pt-7">
              <p className="text-center text-sm text-[#4b5563]">
                New to FreshCart?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-primary transition hover:underline"
                >
                  Create an account
                </Link>
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#6b7280]">
                <span className="flex items-center gap-1.5">
                  <Lock size={13} />
                  SSL Secured
                </span>

                <span className="flex items-center gap-1.5">
                  <Users size={14} />
                  50K+ Users
                </span>

                <span className="flex items-center gap-1.5">
                  <Star size={14} className="fill-current" />
                  4.9 Rating
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
    </GuestOnlyGuard>
  );
}
