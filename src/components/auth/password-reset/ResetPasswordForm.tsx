"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  CircleCheck,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
} from "lucide-react";

import { usePasswordRecovery } from "@/context/PasswordRecoveryContext";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/schemas/password-reset.schema";
import { resetPassword } from "@/services/auth.service";

type Status = { type: "success" | "error"; message: string } | null;

const inputClass =
  "h-12 w-full rounded-lg border bg-white pl-11 pr-11 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50 lg:h-[50px]";

const labelClass = "mb-2 block text-[13px] font-semibold text-[#374151] sm:text-sm";

export default function ResetPasswordForm({ email }: { email: string }) {
  const router = useRouter();
  const { clearRecovery } = usePasswordRecovery();
  const [status, setStatus] = useState<Status>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const isBusy = isLoading || isRedirecting;

  async function onSubmit(values: ResetPasswordFormValues) {
    if (inFlightRef.current || isRedirecting) return;

    inFlightRef.current = true;
    setIsLoading(true);
    setStatus(null);

    try {
      await resetPassword({
        email,
        newPassword: values.newPassword,
      });

      clearRecovery();

      if (!mountedRef.current) return;

      setStatus({
        type: "success",
        message:
          "Your password has been reset successfully. Redirecting to sign in...",
      });
      setIsRedirecting(true);

      redirectTimerRef.current = setTimeout(() => {
        redirectTimerRef.current = null;
        if (mountedRef.current) router.push("/login");
      }, 1800);
    } catch (error) {
      if (!mountedRef.current) return;

      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to reset your password. Please try again.",
      });
    } finally {
      inFlightRef.current = false;

      if (mountedRef.current) setIsLoading(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(onSubmit)(event);
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      aria-busy={isBusy}
      className="space-y-5"
    >
      <div>
        <label htmlFor="reset-new-password" className={labelClass}>
          New Password
        </label>

        <div className="relative">
          <Lock
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"
          />

          <Controller
            name="newPassword"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  setStatus(null);
                }}
                id="reset-new-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                autoComplete="new-password"
                disabled={isBusy}
                aria-invalid={Boolean(errors.newPassword)}
                aria-describedby={
                  errors.newPassword ? "reset-new-password-error" : undefined
                }
                className={`${inputClass} ${
                  errors.newPassword ? "border-red-400" : "border-[#e5e7eb]"
                }`}
              />
            )}
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            disabled={isBusy}
            aria-label={showPassword ? "Hide new password" : "Show new password"}
            aria-pressed={showPassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {errors.newPassword && (
          <p
            id="reset-new-password-error"
            className="mt-1.5 text-xs text-red-500"
          >
            {errors.newPassword.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="reset-confirm-password" className={labelClass}>
          Confirm Password
        </label>

        <div className="relative">
          <Lock
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"
          />

          <Controller
            name="confirmPassword"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  setStatus(null);
                }}
                id="reset-confirm-password"
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm new password"
                autoComplete="new-password"
                disabled={isBusy}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "reset-confirm-password-error"
                    : undefined
                }
                className={`${inputClass} ${
                  errors.confirmPassword ? "border-red-400" : "border-[#e5e7eb]"
                }`}
              />
            )}
          />

          <button
            type="button"
            onClick={() => setShowConfirm((value) => !value)}
            disabled={isBusy}
            aria-label={
              showConfirm ? "Hide confirm password" : "Show confirm password"
            }
            aria-pressed={showConfirm}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
          >
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {errors.confirmPassword && (
          <p
            id="reset-confirm-password-error"
            className="mt-1.5 text-xs text-red-500"
          >
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {status && (
        <div
          role={status.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${
            status.type === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          {status.type === "success" ? (
            <CircleCheck
              size={17}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
          ) : (
            <AlertTriangle
              size={17}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
          )}

          <span>{status.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isBusy}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70 lg:h-[50px]"
      >
        {isLoading ? (
          <>
            <LoaderCircle
              size={18}
              aria-hidden="true"
              className="animate-spin"
            />
            Resetting...
          </>
        ) : (
          "Reset Password"
        )}
      </button>
    </form>
  );
}
