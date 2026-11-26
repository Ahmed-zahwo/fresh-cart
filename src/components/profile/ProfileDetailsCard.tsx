
"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Save, User } from "lucide-react";

import {
  profileDetailsSchema,
  type ProfileDetailsFormValues,
} from "@/schemas/profile.schema";
import { updateMe } from "@/services/user.service";
import type { ProfileUser } from "@/types/user";

const inputClass =
  "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50";

const labelClass = "mb-2 block text-[13px] font-semibold text-[#374151]";

type Status = { type: "success" | "error"; message: string };

type Props = {
  profile: ProfileUser;
  token: string;
  onSaved: (values: ProfileDetailsFormValues) => void;
};

export default function ProfileDetailsCard({ profile, token, onSaved }: Props) {
  const [status, setStatus] = useState<Status | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileDetailsFormValues>({
    resolver: zodResolver(profileDetailsSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
    },
  });

  async function onSubmit(values: ProfileDetailsFormValues) {
    setStatus(null);

    try {
      await updateMe(token, {
        name: values.name,
        email: values.email,
        phone: values.phone,
      });

      reset(values);
      onSaved(values);
      setStatus({ type: "success", message: "Profile updated successfully." });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update your profile. Please try again.",
      });
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e6e9ee] bg-white shadow-sm">
      <div className="p-5 sm:p-6 lg:p-7">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-primary">
            <User size={22} aria-hidden="true" />
          </div>

          <div>
            <h2 className="text-[17px] font-bold text-[#0f172a]">
              Profile Information
            </h2>

            <p className="mt-0.5 text-[13px] text-gray-500">
              Update your personal details
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-5 space-y-4"
        >
          <div>
            <label htmlFor="profile-name" className={labelClass}>
              Full Name
            </label>

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="profile-name"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                  className={`${inputClass} ${
                    errors.name ? "border-red-400" : "border-[#e5e7eb]"
                  }`}
                />
              )}
            />

            {errors.name && (
              <p className="mt-1.5 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="profile-email" className={labelClass}>
              Email Address
            </label>

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="profile-email"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.email)}
                  className={`${inputClass} ${
                    errors.email ? "border-red-400" : "border-[#e5e7eb]"
                  }`}
                />
              )}
            />

            {errors.email && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="profile-phone" className={labelClass}>
              Phone Number
            </label>

            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="profile-phone"
                  type="tel"
                  placeholder="01xxxxxxxxx"
                  autoComplete="tel"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.phone)}
                  className={`${inputClass} ${
                    errors.phone ? "border-red-400" : "border-[#e5e7eb]"
                  }`}
                />
              )}
            />

            {errors.phone && (
              <p className="mt-1.5 text-xs text-red-500">
                {errors.phone.message}
              </p>
            )}
          </div>

          {status && (
            <p
              role={status.type === "error" ? "alert" : "status"}
              className={
                status.type === "success"
                  ? "rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
                  : "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              }
            >
              {status.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-10px_rgba(22,163,74,0.65)] transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} aria-hidden="true" />
                Save Changes
              </>
            )}
          </button>
        </form>
      </div>

      <div className="border-t border-[#eef1f4] bg-[#fbfcfd] px-5 py-5 sm:px-6 lg:px-7">
        <h3 className="text-[15px] font-bold text-[#0f172a]">
          Account Information
        </h3>

        <dl className="mt-3.5 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-gray-500">User ID</dt>
            <dd className="break-all text-right font-medium text-[#1f2937]">
              {profile._id || "-"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-gray-500">Role</dt>
            <dd>
              <span className="inline-flex rounded-md bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                {profile.role || "User"}
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
