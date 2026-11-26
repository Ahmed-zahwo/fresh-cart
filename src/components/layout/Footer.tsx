import Link from "next/link";

type FooterLink = {
  label: string;
  href?: string;
};

type FooterColumn = {
  title: string;
  links: FooterLink[];
};

type IconProps = {
  className?: string;
};

const footerColumns: FooterColumn[] = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Brands", href: "/brands" },
      { label: "Electronics" },
      { label: "Men's Fashion" },
      { label: "Women's Fashion" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My Account", href: "/profile/settings" },
      { label: "Order History", href: "/orders" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Shopping Cart", href: "/cart" },
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/signup" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "mailto:support@freshcart.com" },
      { label: "Help Center" },
      { label: "Shipping Info" },
      { label: "Returns & Refunds" },
      { label: "Track Order", href: "/orders" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy" },
      { label: "Terms of Service" },
      { label: "Cookie Policy" },
    ],
  },
];

function CartLogoIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 25"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M1.5 1.5h21.5l-2.6 11H5.8L1.5 1.5Z" />
      <path d="M4.5 5.5h16" />
      <path d="M4.2 9.2h15" />
      <path d="M23 1.5c1.5-.5 2.6-1 4.2-1 1.4 0 2.4.4 3 .9" />
      <path d="M12.6 12.5v4" />
      <path d="M5.5 16.5h14.2" />
      <circle cx="7.4" cy="19.7" r="1.8" />
      <circle cx="13" cy="19.7" r="1.8" />
      <circle cx="18.6" cy="19.7" r="1.8" />
      <path d="M1.2 23.4h30" />
    </svg>
  );
}

function PhoneIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2Z" />
    </svg>
  );
}

function MailIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
    </svg>
  );
}

function LocationIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
    </svg>
  );
}

function FacebookIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 320 512"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M80 299.3V512h116V299.3h86.5l18-97.8H196v-34.6c0-51.7 20.3-71.5 72.7-71.5 16.3 0 29.4.4 37 1.2V7.9C291.4 4 256.4 0 236.2 0 129.3 0 80 50.5 80 159.4v42.1H14v97.8h66Z" />
    </svg>
  );
}

function TwitterIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M459.37 151.716c.325 4.548.325 9.097.325 13.645 0 138.72-105.583 298.558-298.558 298.558-59.452 0-114.68-17.219-161.137-47.106 8.447.974 16.568 1.299 25.34 1.299 49.055 0 94.213-16.568 130.274-44.832-46.132-.975-84.792-31.188-98.112-72.772 6.498.974 12.995 1.624 19.818 1.624 9.421 0 18.843-1.3 27.614-3.573-48.081-9.747-84.143-51.98-84.143-102.985v-1.299c13.969 7.797 30.214 12.67 47.431 13.319-28.264-18.843-46.781-51.005-46.781-87.391 0-19.492 5.197-37.36 14.294-52.954 51.655 63.675 129.3 105.258 216.365 109.807-1.624-7.797-2.599-15.918-2.599-24.04 0-57.828 46.782-104.934 104.934-104.934 30.213 0 57.502 12.67 76.67 33.137 23.715-4.548 46.456-13.32 66.599-25.34-7.798 24.366-24.366 44.833-46.132 57.827 21.117-2.273 41.584-8.122 60.426-16.243-14.292 20.791-32.161 39.308-52.628 54.253Z" />
    </svg>
  );
}

function InstagramIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2C2 8.9 2 12 2 12s0 3.1.4 4.8a2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2C22 15.1 22 12 22 12s0-3.1-.4-4.8Z" />
      <path d="M10 15.2V8.8l5.2 3.2-5.2 3.2Z" fill="#1e2939" />
    </svg>
  );
}

const socialLinks = [
  {
    label: "Facebook",
    icon: FacebookIcon,
    className: "h-[18px] w-[11px]",
  },
  {
    label: "Twitter",
    icon: TwitterIcon,
    className: "h-[17px] w-[20px]",
  },
  {
    label: "Instagram",
    icon: InstagramIcon,
    className: "h-5 w-5",
  },
  {
    label: "YouTube",
    icon: YoutubeIcon,
    className: "h-[18px] w-[22px]",
  },
];

const contactItems = [
  {
    label: "+1 (800) 123-4567",
    href: "tel:+18001234567",
    icon: PhoneIcon,
  },
  {
    label: "support@freshcart.com",
    href: "mailto:support@freshcart.com",
    icon: MailIcon,
  },
  {
    label: "123 Commerce Street, New York, NY 10001",
    href: null,
    icon: LocationIcon,
  },
];

const paymentMethods = [
  {
    label: "Visa",
    logo: (
      <svg
        viewBox="0 8.262 24 7.496"
        fill="currentColor"
        className="h-2.5 w-8"
        aria-hidden="true"
      >
        <path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" />
      </svg>
    ),
  },
  {
    label: "Mastercard",
    logo: (
      <svg
        viewBox="0 4.584 24 14.832"
        fill="currentColor"
        className="h-4 w-auto"
        aria-hidden="true"
      >
        <path d="M11.343 18.031c.058.049.12.098.181.146-1.177.783-2.59 1.238-4.107 1.238C3.32 19.416 0 16.096 0 12c0-4.095 3.32-7.416 7.416-7.416 1.518 0 2.931.456 4.105 1.238-.06.051-.12.098-.165.15C9.6 7.489 8.595 9.688 8.595 12c0 2.311 1.001 4.51 2.748 6.031zm5.241-13.447c-1.52 0-2.931.456-4.105 1.238.06.051.12.098.165.15C14.4 7.489 15.405 9.688 15.405 12c0 2.31-1.001 4.507-2.748 6.031-.058.049-.12.098-.181.146 1.177.783 2.588 1.238 4.107 1.238C20.68 19.416 24 16.096 24 12c0-4.094-3.32-7.416-7.416-7.416zM12 6.174c-.096.075-.189.15-.28.231C10.156 7.764 9.169 9.765 9.169 12c0 2.236.987 4.236 2.551 5.595.09.08.185.158.28.232.096-.074.189-.152.28-.232 1.563-1.359 2.551-3.359 2.551-5.595 0-2.235-.987-4.236-2.551-5.595-.09-.08-.184-.156-.28-.231z" />
      </svg>
    ),
  },
  {
    label: "PayPal",
    logo: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M15.607 4.653H8.941L6.645 19.251H1.82L4.862 0h7.995c3.754 0 6.375 2.294 6.473 5.513-.648-.478-2.105-.86-3.722-.86m6.57 5.546c0 3.41-3.01 6.853-6.958 6.853h-2.493L11.595 24H6.74l1.845-11.538h3.592c4.208 0 7.346-3.634 7.153-6.949a5.24 5.24 0 0 1 2.848 4.686M9.653 5.546h6.408c.907 0 1.942.222 2.363.541-.195 2.741-2.655 5.483-6.441 5.483H8.714Z" />
      </svg>
    ),
  },
];

function FooterLinkItem({ link }: { link: FooterLink }) {
  if (link.href?.startsWith("mailto:")) {
    return (
      <li>
        <a
          href={link.href}
          className="transition-colors hover:text-white"
        >
          {link.label}
        </a>
      </li>
    );
  }

  return (
    <li>
      {link.href ? (
        <Link
          href={link.href}
          className="transition-colors hover:text-white"
        >
          {link.label}
        </Link>
      ) : (
        <span>{link.label}</span>
      )}
    </li>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#101828] text-[#99a1af]">
      <div className="mx-auto w-full max-w-384 px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[30%_17.5%_17.5%_17.5%_minmax(0,1fr)] md:gap-0 lg:grid-cols-[34.78%_17.74%_17.54%_17.44%_minmax(0,1fr)] xl:grid-cols-[34.91%_17.88%_16.83%_16.82%_minmax(0,1fr)]">
          <div className="md:pr-6 lg:pr-0">
            <Link
              href="/"
              aria-label="FreshCart home"
              className="inline-flex h-12 items-center gap-1.5 rounded-lg bg-white pl-4 pr-6"
            >
              <CartLogoIcon className="h-[25px] w-8 shrink-0 text-[#0aad0a]" />
              <span className="relative top-0.5 text-[26px] font-bold leading-none text-[#101828]">
                FreshCart
              </span>
            </Link>

            <p className="mt-7.5 max-w-[430px] text-sm leading-[23px] lg:max-w-[300px] xl:max-w-[430px]">
              FreshCart is your one-stop destination for quality products. From
              fashion to electronics, we bring you the best brands at
              competitive prices with a seamless shopping experience.
            </p>

            <div className="mt-6 space-y-3 text-sm leading-5 lg:max-w-[280px] xl:max-w-none">
              {contactItems.map((item) => {
                const Icon = item.icon;

                return item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    className="flex items-start gap-4 transition-colors hover:text-white"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#22c55e]" />
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <div
                    key={item.label}
                    className="flex items-start gap-4"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#22c55e]" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <span
                    key={social.label}
                    role="img"
                    aria-label={social.label}
                    title={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1e2939] text-[#99a1af]"
                  >
                    <Icon className={social.className} />
                  </span>
                );
              })}
            </div>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-xl font-semibold leading-7 text-white">
                {column.title}
              </h3>

              <ul className="mt-6 space-y-4 text-sm leading-5">
                {column.links.map((link) => (
                  <FooterLinkItem key={link.label} link={link} />
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-[#1e2939]">
        <div className="mx-auto flex w-full max-w-384 flex-col items-center gap-0.5 px-4 py-6 text-center md:flex-row md:justify-between md:gap-0 md:text-left">
          <p className="text-sm leading-5 text-[#6a7282]">
            © 2026 FreshCart. All rights reserved.
          </p>

          <div className="flex min-h-5 items-center gap-5 text-sm leading-5 text-[#6a7282]">
            {paymentMethods.map((method) => (
              <span
                key={method.label}
                role="img"
                aria-label={method.label}
                className="flex items-center"
              >
                {method.logo}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
