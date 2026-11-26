
"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle, Lock } from "lucide-react";

import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/schemas/profile.schema";
import { changeMyPassword } from "@/services/user.service";

const inputClass =
  "h-11 w-full rounded-lg border bg-white px-3.5 pr-11 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50";

const labelClass = "mb-2 block text-[13px] font-semibold text-[#374151]";

type Status = { type: "success" | "error"; message: string };

type Props = {
  token: string;
};

export default function ChangePasswordCard({ token }: Props) {
  const [status, setStatus] = useState<Status | null>(null);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      currentPassword: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ChangePasswordFormValues) {
    setStatus(null);

    try {
      await changeMyPassword(token, {
        currentPassword: values.currentPassword,
        password: values.password,
        rePassword: values.confirmPassword,
      });

      reset();
      setStatus({ type: "success", message: "Password changed successfully." });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to change your password. Please try again.",
      });
    }
  }

  function visibility(state: boolean) {
    return state ? "text" : "password";
  }

  return (
    <section className="rounded-2xl border border-[#e6e9ee] bg-white p-5 shadow-sm sm:p-6 lg:p-7">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
          <Lock size={21} aria-hidden="true" />
        </div>

        <div>
          <h2 className="text-[17px] font-bold text-[#0f172a]">
            Change Password
          </h2>

          <p className="mt-0.5 text-[13px] text-gray-500">
            Update your account password
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-5 space-y-4"
      >
        <div>
          <label htmlFor="current-password" className={labelClass}>
            Current Password
          </label>

          <div className="relative">
            <Controller
              name="currentPassword"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="current-password"
                  type={visibility(showCurrent)}
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.currentPassword)}
                  className={`${inputClass} ${
                    errors.currentPassword ? "border-red-400" : "border-[#e5e7eb]"
                  }`}
                />
              )}
            />

            <button
              type="button"
              onClick={() => setShowCurrent((value) => !value)}
              disabled={isSubmitting}
              aria-label={showCurrent ? "Hide current password" : "Show current password"}
              aria-pressed={showCurrent}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
            >
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.currentPassword && (
            <p className="mt-1.5 text-xs text-red-500">
              {errors.currentPassword.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="new-password" className={labelClass}>
            New Password
          </label>

          <div className="relative">
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="new-password"
                  type={visibility(showNew)}
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.password)}
                  className={`${inputClass} ${
                    errors.password ? "border-red-400" : "border-[#e5e7eb]"
                  }`}
                />
              )}
            />

            <button
              type="button"
              onClick={() => setShowNew((value) => !value)}
              disabled={isSubmitting}
              aria-label={showNew ? "Hide new password" : "Show new password"}
              aria-pressed={showNew}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <p className="mt-1.5 text-[11px] leading-4 text-gray-500">
            Must be at least 8 characters, with uppercase and lowercase letters,
            a number, and a special character.
          </p>

          {errors.password && (
            <p className="mt-1.5 text-xs text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirm-password" className={labelClass}>
            Confirm New Password
          </label>

          <div className="relative">
            <Controller
              name="confirmPassword"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id="confirm-password"
                  type={visibility(showConfirm)}
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={`${inputClass} ${
                    errors.confirmPassword
                      ? "border-red-400"
                      : "border-[#e5e7eb]"
                  }`}
                />
              )}
            />

            <button
              type="button"
              onClick={() => setShowConfirm((value) => !value)}
              disabled={isSubmitting}
              aria-label={
                showConfirm
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              aria-pressed={showConfirm}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-red-500">
              {errors.confirmPassword.message}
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
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#f59e0b] to-[#ea580c] px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-10px_rgba(234,88,12,0.65)] transition hover:from-[#f59e0b] hover:to-[#f97316] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                size={17}
                className="animate-spin"
                aria-hidden="true"
              />
              Changing...
            </>
          ) : (
            <>
              <Lock size={16} aria-hidden="true" />
              Change Password
            </>
          )}
        </button>
      </form>
    </section>
  );
}
