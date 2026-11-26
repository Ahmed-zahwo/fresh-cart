"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, MapPin, Plus } from "lucide-react";

import Modal from "@/components/ui/Modal";
import {
  addressFormSchema,
  type AddressFormValues,
} from "@/schemas/address.schema";
import { createAddress } from "@/services/address.service";

const inputClass =
  "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50";

const labelClass = "mb-2 block text-[13px] font-semibold text-[#374151]";

const errorClass = "mt-1.5 text-xs text-red-500";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  token: string;
  sessionKey: string;
  onSaved: (sessionKey: string) => void;
};

export default function AddAddressModal({
  isOpen,
  onClose,
  token,
  sessionKey,
  onSaved,
}: Props) {
  const [submitError, setSubmitError] = useState("");
  const isMountedRef = useRef(true);

  useLayoutEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      details: "",
      phone: "",
      city: "",
    },
  });

  function handleClose() {
    if (isSubmitting) return;

    reset();
    setSubmitError("");
    onClose();
  }

  async function onSubmit(values: AddressFormValues) {
    setSubmitError("");

    try {
      await createAddress(token, {
        name: values.name,
        details: values.details,
        phone: values.phone,
        city: values.city,
      });

      if (!isMountedRef.current) return;

      reset();
      onSaved(sessionKey);
    } catch (error) {
      if (!isMountedRef.current) return;

      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to save your address. Please try again.",
      );
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(onSubmit)(event);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add New Address"
      description="Save a delivery address for faster checkout."
      icon={<MapPin size={21} aria-hidden="true" />}
    >
      <form
        noValidate
        onSubmit={handleFormSubmit}
        aria-busy={isSubmitting}
        className="space-y-4"
      >
        <div>
          <label htmlFor="address-name" className={labelClass}>
            Address Name <span className="text-primary">*</span>
          </label>

          <input
            {...register("name")}
            id="address-name"
            type="text"
            placeholder="e.g. Home, Work"
            autoComplete="off"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "address-name-error" : undefined}
            className={`${inputClass} ${
              errors.name ? "border-red-400" : "border-[#e5e7eb]"
            }`}
          />

          {errors.name && (
            <p id="address-name-error" className={errorClass}>
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="address-details" className={labelClass}>
            Street Address <span className="text-primary">*</span>
          </label>

          <input
            {...register("details")}
            id="address-details"
            type="text"
            placeholder="Building, street, and area"
            autoComplete="street-address"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.details)}
            aria-describedby={
              errors.details ? "address-details-error" : undefined
            }
            className={`${inputClass} ${
              errors.details ? "border-red-400" : "border-[#e5e7eb]"
            }`}
          />

          {errors.details && (
            <p id="address-details-error" className={errorClass}>
              {errors.details.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="address-city" className={labelClass}>
              City <span className="text-primary">*</span>
            </label>

            <input
              {...register("city")}
              id="address-city"
              type="text"
              placeholder="e.g. Cairo"
              autoComplete="address-level2"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={
                errors.city ? "address-city-error" : undefined
              }
              className={`${inputClass} ${
                errors.city ? "border-red-400" : "border-[#e5e7eb]"
              }`}
            />

            {errors.city && (
              <p id="address-city-error" className={errorClass}>
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="address-phone" className={labelClass}>
              Phone Number <span className="text-primary">*</span>
            </label>

            <input
              {...register("phone")}
              id="address-phone"
              type="tel"
              inputMode="tel"
              placeholder="01xxxxxxxxx"
              autoComplete="tel"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? "address-phone-error" : undefined
              }
              className={`${inputClass} ${
                errors.phone ? "border-red-400" : "border-[#e5e7eb]"
              }`}
            />

            {errors.phone && (
              <p id="address-phone-error" className={errorClass}>
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        {submitError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
          >
            {submitError}
          </p>
        )}

        <div className="flex flex-col gap-3 border-t border-[#eef1f4] pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-200 px-5 text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="text-sm font-semibold">Cancel</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-white shadow-[0_10px_22px_-10px_rgba(22,163,74,0.65)] transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold">Saving...</span>
              </>
            ) : (
              <>
                <Plus size={17} aria-hidden="true" />
                <span className="text-sm font-semibold">Save Address</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
