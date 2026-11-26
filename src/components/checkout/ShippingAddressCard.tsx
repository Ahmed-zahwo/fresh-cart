import Link from "next/link";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import {
  AlertTriangle,
  Bookmark,
  Building2,
  Home,
  Info,
  LoaderCircle,
  MapPin,
  MapPinOff,
  Phone,
  Plus,
  RefreshCw,
} from "lucide-react";

import type { CheckoutFormValues } from "@/schemas/checkout.schema";
import type { Address } from "@/types/address";

import CheckoutCard from "./CheckoutCard";

interface ShippingAddressCardProps {
  register: UseFormRegister<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
  disabled: boolean;
  addresses: Address[];
  selectedAddressId: string | null;
  isAddressesLoading: boolean;
  addressesError: string;
  onSelectAddress: (address: Address) => void;
  onSelectManual: () => void;
  onFieldEdited: () => void;
  onRetryAddresses: () => void;
}

function fieldClass(hasError: boolean) {
  return `h-12 w-full rounded-lg border bg-[#f8fafc] pl-11 pr-4 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-100 ${
    hasError ? "border-red-400" : "border-[#e5e7eb]"
  }`;
}

function addressOptionClass(isSelected: boolean, isDisabled: boolean) {
  return `flex w-full items-start gap-3 rounded-xl border p-4 text-left transition focus-within:ring-2 focus-within:ring-primary/30 focus-within:ring-offset-2 ${
    isDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
  } ${
    isSelected
      ? "border-primary bg-[#f0fdf4]"
      : "border-[#e5e7eb] bg-white hover:border-primary/40 hover:bg-[#f8fafc]"
  }`;
}

function manualOptionClass(isSelected: boolean, isDisabled: boolean) {
  return `flex w-full items-center gap-3 rounded-xl border-2 border-dashed p-3.5 text-left transition focus-within:ring-2 focus-within:ring-primary/30 focus-within:ring-offset-2 ${
    isDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
  } ${
    isSelected
      ? "border-primary bg-[#f0fdf4]"
      : "border-[#e5e7eb] bg-white hover:border-primary/40 hover:bg-[#f8fafc]"
  }`;
}

export default function ShippingAddressCard({
  register,
  errors,
  disabled,
  addresses,
  selectedAddressId,
  isAddressesLoading,
  addressesError,
  onSelectAddress,
  onSelectManual,
  onFieldEdited,
  onRetryAddresses,
}: ShippingAddressCardProps) {
  const isManualSelected = selectedAddressId === null;

  return (
    <CheckoutCard
      title="Shipping Address"
      subtitle="Where should we deliver your order?"
      icon={Home}
    >
      <div>
        <div className="flex items-center gap-2">
          <Bookmark size={16} className="text-primary" aria-hidden="true" />

          <h3 className="text-sm font-semibold text-gray-900">
            Saved Addresses
          </h3>
        </div>

        <p className="mt-1 text-xs leading-5 text-gray-500">
          Select a saved address or enter a new one below
        </p>

        <fieldset className="mt-3 min-w-0">
          <legend className="sr-only">Choose a shipping address</legend>

          <div className="space-y-3">
            {isAddressesLoading && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-dashed border-gray-200 bg-[#f8fafc] px-4 py-3 text-xs font-medium text-gray-500"
              >
                <LoaderCircle
                  size={15}
                  className="animate-spin text-primary"
                  aria-hidden="true"
                />
                Loading saved addresses...
              </div>
            )}

            {!isAddressesLoading && addressesError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3.5"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    size={16}
                    className="mt-0.5 shrink-0 text-red-500"
                    aria-hidden="true"
                  />

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-red-700">
                      Saved addresses could not be loaded.
                    </p>

                    <p className="mt-0.5 break-words text-xs leading-5 text-red-600">
                      {addressesError}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onRetryAddresses}
                  disabled={disabled}
                  className="mt-3 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  Retry
                </button>
              </div>
            )}

            {!isAddressesLoading &&
              !addressesError &&
              addresses.length > 0 &&
              addresses.map((address) => {
                const isSelected = selectedAddressId === address._id;

                return (
                  <label
                    key={address._id}
                    className={addressOptionClass(isSelected, disabled)}
                  >
                    <input
                      type="radio"
                      name="shipping-address"
                      value={address._id}
                      checked={isSelected}
                      onChange={() => onSelectAddress(address)}
                      disabled={disabled}
                      className="sr-only"
                    />

                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f3f4f6] text-[#6b7280]"
                      aria-hidden="true"
                    >
                      <MapPin size={18} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-semibold leading-5 text-gray-900">
                        {address.name}
                      </span>

                      <span className="mt-0.5 block break-words text-xs leading-5 text-gray-500">
                        {address.details}
                      </span>

                      <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Phone
                            size={13}
                            className="shrink-0 text-gray-400"
                            aria-hidden="true"
                          />
                          <span dir="ltr" className="break-all">
                            {address.phone}
                          </span>
                        </span>

                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Building2
                            size={13}
                            className="shrink-0 text-gray-400"
                            aria-hidden="true"
                          />
                          <span className="break-words">{address.city}</span>
                        </span>
                      </span>
                    </span>
                  </label>
                );
              })}

            {!isAddressesLoading &&
              !addressesError &&
              addresses.length === 0 && (
                <div className="flex items-start gap-3 rounded-xl border border-dashed border-gray-200 bg-[#f8fafc] p-3.5">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-gray-400 ring-1 ring-gray-200"
                    aria-hidden="true"
                  >
                    <MapPinOff size={17} />
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-700">
                      No saved addresses yet
                    </p>

                    <p className="mt-0.5 text-xs leading-5 text-gray-500">
                      Add an address from your profile to reuse it here.
                    </p>

                    <Link
                      href="/profile/addresses"
                      className="mt-1.5 inline-flex min-h-9 items-center text-xs font-semibold text-primary transition hover:text-green-700"
                    >
                      Manage addresses
                    </Link>
                  </div>
                </div>
              )}

            <label className={manualOptionClass(isManualSelected, disabled)}>
              <input
                type="radio"
                name="shipping-address"
                value="manual"
                checked={isManualSelected}
                onChange={onSelectManual}
                disabled={disabled}
                className="sr-only"
              />

              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  isManualSelected
                    ? "bg-primary text-white"
                    : "bg-[#f3f4f6] text-[#6b7280]"
                }`}
                aria-hidden="true"
              >
                <Plus size={17} />
              </span>

              <span className="min-w-0">
                <span className="block text-sm font-semibold text-gray-900">
                  Use a different address
                </span>

                <span className="mt-0.5 block text-xs text-gray-500">
                  Enter a new shipping address manually
                </span>
              </span>
            </label>
          </div>
        </fieldset>
      </div>

      <div className="mt-7 flex items-start gap-3 rounded-xl bg-[#eff6ff] p-3.5">
        <Info
          size={17}
          className="mt-0.5 shrink-0 text-blue-600"
          aria-hidden="true"
        />

        <div>
          <p className="text-sm font-semibold text-blue-700">
            Delivery Information
          </p>

          <p className="mt-0.5 text-xs leading-5 text-blue-600">
            Please ensure your address is accurate for smooth delivery
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="checkout-city"
            className="mb-2 block text-sm font-semibold text-[#374151]"
          >
            City <span className="text-primary">*</span>
          </label>

          <div className="relative">
            <Building2
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"
            />

            <input
              {...register("city")}
              onInput={onFieldEdited}
              id="checkout-city"
              type="text"
              autoComplete="address-level2"
              placeholder="e.g. Cairo, Alexandria, Giza"
              disabled={disabled}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={
                errors.city ? "checkout-city-error" : undefined
              }
              className={fieldClass(Boolean(errors.city))}
            />
          </div>

          {errors.city && (
            <p
              id="checkout-city-error"
              className="mt-1.5 text-xs text-red-500"
            >
              {errors.city.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="checkout-details"
            className="mb-2 block text-sm font-semibold text-[#374151]"
          >
            Street Address <span className="text-primary">*</span>
          </label>

          <div className="relative">
            <MapPin
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-3.5 text-[#9ca3af]"
            />

            <textarea
              {...register("details")}
              onInput={onFieldEdited}
              id="checkout-details"
              rows={3}
              autoComplete="street-address"
              placeholder="Street name, building number, floor, apartment..."
              disabled={disabled}
              aria-invalid={Boolean(errors.details)}
              aria-describedby={
                errors.details ? "checkout-details-error" : undefined
              }
              className={`min-h-[96px] w-full resize-none rounded-lg border bg-[#f8fafc] pl-11 pr-4 pt-3 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-100 ${
                errors.details ? "border-red-400" : "border-[#e5e7eb]"
              }`}
            />
          </div>

          {errors.details && (
            <p
              id="checkout-details-error"
              className="mt-1.5 text-xs text-red-500"
            >
              {errors.details.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="checkout-phone"
            className="mb-2 block text-sm font-semibold text-[#374151]"
          >
            Phone Number <span className="text-primary">*</span>
          </label>

          <div className="relative">
            <Phone
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"
            />

            <input
              {...register("phone")}
              onInput={onFieldEdited}
              id="checkout-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01xxxxxxxxx"
              disabled={disabled}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? "checkout-phone-error" : "checkout-phone-hint"
              }
              className={`${fieldClass(Boolean(errors.phone))} pr-[7.5rem]`}
            />

            <span
              id="checkout-phone-hint"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 whitespace-nowrap text-right text-[10px] leading-4 text-gray-400"
            >
              Egyptian numbers only
            </span>
          </div>

          {errors.phone && (
            <p
              id="checkout-phone-error"
              className="mt-1.5 text-xs text-red-500"
            >
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>
    </CheckoutCard>
  );
}
