import Link from "next/link";
import { Bike, ShieldCheck, Star } from "lucide-react";
import SignupForm from "@/components/auth/SignupForm";
import GuestOnlyGuard from "@/components/auth/GuestOnlyGuard";

const features = [
  {
    title: "Premium Quality",
    description: "Premium quality products sourced from trusted suppliers.",
    icon: Star,
  },
  {
    title: "Fast Delivery",
    description: "Same-day delivery available in most areas",
    icon: Bike,
  },
  {
    title: "Secure Shopping",
    description: "Your data and payments are completely secure",
    icon: ShieldCheck,
  },
];

function TestimonialAvatar() {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="h-11 w-11 shrink-0 rounded-full"
    >
      <defs>
        <clipPath id="signup-testimonial-avatar">
          <circle cx="24" cy="24" r="24" />
        </clipPath>
      </defs>

      <g clipPath="url(#signup-testimonial-avatar)">
        <circle cx="24" cy="24" r="24" fill="#dcfce7" />
        <path
          d="M6 48c1.2-8.5 7.5-12.5 18-12.5s16.8 4 18 12.5z"
          fill="#b45309"
        />
        <circle cx="24" cy="21" r="9.5" fill="#f1c27d" />
        <path
          d="M13.5 22.5c-.4-8.5 4-13.5 10.5-13.5s10.9 5 10.5 13.5c-1.4-4.8-4.3-7.3-10.5-7.3s-9.1 2.5-10.5 7.3z"
          fill="#1f2937"
        />
        <circle cx="21" cy="21.5" r="1" fill="#334155" />
        <circle cx="27" cy="21.5" r="1" fill="#334155" />
        <path
          d="M21.5 25.5c1.5 1.1 3.5 1.1 5 0"
          fill="none"
          stroke="#334155"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default function SignupPage() {
  return (
    <GuestOnlyGuard>
    <main className="flex-1 bg-[#f9fafb] px-4 py-6 sm:px-6 md:bg-white md:px-4 md:py-4 lg:bg-[#f9fafb] lg:px-2 lg:py-2">
      <div className="mx-auto grid w-full max-w-7xl items-start gap-8 md:grid-cols-2 md:gap-6 lg:grid-cols-2 lg:gap-10">
        <section className="mx-auto w-full max-w-xl md:mx-0 md:max-w-none lg:max-w-none lg:pt-4 lg:pl-4">
          <h1 className="text-[30px] font-bold leading-[1.15] text-[#374151] sm:text-[32px] md:text-[28px] lg:text-[32px]">
            Welcome to <span className="text-primary">FreshCart</span>
          </h1>

          <p className="mt-3 max-w-150 text-base leading-7 text-[#4b5563] md:text-[15px] lg:text-base">
            Join thousands of happy customers who enjoy fresh groceries
            delivered right to their doorstep.
          </p>

          <ul className="mt-8 space-y-6">
            {features.map(({ title, description, icon: Icon }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-primary">
                  <Icon size={20} />
                </span>

                <div>
                  <h2 className="text-base font-semibold leading-6 text-[#374151]">
                    {title}
                  </h2>

                  <p className="mt-0.5 text-sm leading-5 text-[#4b5563]">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <figure className="mt-8 rounded-lg border border-[#e5e7eb] bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <TestimonialAvatar />

              <div>
                <figcaption className="text-sm font-semibold text-[#374151]">
                  Sarah Johnson
                </figcaption>

                <div className="mt-0.5 flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={14}
                      className="fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
              </div>
            </div>

            <blockquote className="mt-3 text-sm italic leading-6 text-[#374151]">
              “FreshCart has transformed my shopping experience. The quality of
              the products is outstanding, and the delivery is always on time.
              Highly recommend!”
            </blockquote>
          </figure>
        </section>

        <section className="mx-auto w-full max-w-xl rounded-2xl border border-[#e5e7eb] bg-white px-5 py-7 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:px-7 sm:py-8 md:mx-0 md:max-w-none md:px-7 md:py-8 lg:max-w-none lg:px-8 lg:py-9">
          <header className="mb-7 text-center">
            <h2 className="text-[26px] font-bold leading-tight text-[#374151] sm:text-[30px] md:text-[28px] lg:text-[30px]">
              Create Your Account
            </h2>

            <p className="mt-2 text-sm text-[#6b7280]">
              Start your fresh journey with us today
            </p>
          </header>

          <SignupForm />

          <p className="mt-7 text-center text-sm text-[#4b5563]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary transition hover:underline"
            >
              Sign In
            </Link>
          </p>
        </section>
      </div>
    </main>
    </GuestOnlyGuard>
  );
}
