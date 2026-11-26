import {
  Banknote,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

import CheckoutCard from "./CheckoutCard";

interface PaymentMethodCardProps {
  disabled: boolean;
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

export type PaymentMethod = "cash-on-delivery" | "online";

function CardBrandMarks() {
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-extrabold italic text-[#1a1f71] ring-1 ring-gray-200">
        VISA
      </span>

      <span className="relative flex h-4 w-7 items-center justify-center rounded bg-white ring-1 ring-gray-200">
        <span className="absolute left-1 h-2.5 w-2.5 rounded-full bg-[#eb001b]" />
        <span className="absolute right-1 h-2.5 w-2.5 rounded-full bg-[#f79e1b]" />
      </span>

      <span className="rounded bg-[#2e77bc] px-1 py-0.5 text-[8px] font-bold text-white">
        AMEX
      </span>
    </div>
  );
}

export default function PaymentMethodCard({
  disabled,
  value,
  onChange,
}: PaymentMethodCardProps) {
  return (
    <CheckoutCard
      title="Payment Method"
      subtitle="Choose how you'd like to pay"
      icon={CreditCard}
    >
      <fieldset disabled={disabled}>
        <legend className="sr-only">Payment method</legend>

        <div className="space-y-3">
          <label className={`flex cursor-pointer items-center gap-3 rounded-xl p-3.5 ${value === "cash-on-delivery" ? "border-2 border-primary bg-[#f0fdf4]" : "border border-gray-200 bg-white"}`}>
            <input
              type="radio"
              name="payment-method"
              value="cash-on-delivery"
              checked={value === "cash-on-delivery"}
              onChange={() => onChange("cash-on-delivery")}
              className="sr-only"
            />

            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-primary">
              <Banknote size={21} aria-hidden="true" />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-gray-900">
                Cash on Delivery
              </span>

              <span className="mt-0.5 block text-xs text-gray-500">
                Pay when your order arrives
              </span>
            </span>

            {value === "cash-on-delivery" ? (
              <CheckCircle2
                size={20}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />
            ) : (
              <span
                className="h-5 w-5 shrink-0 rounded-full border-2 border-gray-200"
                aria-hidden="true"
              />
            )}
          </label>

          <label className={`flex cursor-pointer items-center gap-3 rounded-xl p-3.5 ${value === "online" ? "border-2 border-primary bg-[#f0fdf4]" : "border border-gray-200 bg-white"}`}>
            <input
              type="radio"
              name="payment-method"
              value="online"
              checked={value === "online"}
              onChange={() => onChange("online")}
              className="sr-only"
            />

            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${value === "online" ? "bg-green-100 text-primary" : "bg-gray-100 text-gray-400"}`}>
              <CreditCard size={20} aria-hidden="true" />
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-gray-700">
                  Pay Online
                </span>

                <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700">
                  Stripe Checkout
                </span>
              </span>

              <span className="mt-0.5 block text-xs text-gray-500">
                Pay securely on Stripe
              </span>

              <span className="mt-2 block">
                <CardBrandMarks />
              </span>
            </span>

            {value === "online" ? (
              <CheckCircle2
                size={20}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />
            ) : (
              <span
                className="h-5 w-5 shrink-0 rounded-full border-2 border-gray-200"
                aria-hidden="true"
              />
            )}
          </label>
        </div>
      </fieldset>

      <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#f0fdf4] p-3.5">
        <ShieldCheck
          size={19}
          className="mt-0.5 shrink-0 text-primary"
          aria-hidden="true"
        />

        <div>
          <p className="text-sm font-semibold text-gray-800">
            Secure &amp; Encrypted
          </p>

          <p className="mt-0.5 text-xs leading-5 text-gray-500">
            Your payment info is protected with 256-bit SSL encryption.
          </p>
        </div>
      </div>
    </CheckoutCard>
  );
}
