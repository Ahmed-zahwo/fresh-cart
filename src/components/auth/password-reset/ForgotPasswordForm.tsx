"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  CircleCheck,
  LoaderCircle,
  Mail,
} from "lucide-react";

import { usePasswordRecovery } from "@/context/PasswordRecoveryContext";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/schemas/password-reset.schema";
import { forgotPassword } from "@/services/auth.service";

type Status = { type: "success" | "error"; message: string } | null;

export default function ForgotPasswordForm() {
  const router = useRouter();
  const { startRecovery } = usePasswordRecovery();
  const [status, setStatus] = useState<Status>(null);
  const [isLoading, setIsLoading] = useState(false);
  const inFlightRef = useRef(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    setIsLoading(true);
    setStatus(null);

    try {
      const email = values.email.trim();

      await forgotPassword({ email });

      setStatus({
        type: "success",
        message:
          "Reset code sent successfully. Please check your email inbox.",
      });

      startRecovery(email);
      router.push("/verify-reset-code");
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to send the reset code. Please try again.",
      });
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(onSubmit)(event);
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      aria-busy={isLoading}
      className="space-y-5"
    >
      <div>
        <label
          htmlFor="forgot-email"
          className="mb-2 block text-[13px] font-semibold text-[#374151] sm:text-sm"
        >
          Email Address
        </label>

        <div className="relative">
          <Mail
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"
          />

          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  setStatus(null);
                }}
                id="forgot-email"
                type="email"
                placeholder="Enter your email address"
                autoComplete="email"
                inputMode="email"
                disabled={isLoading}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "forgot-email-error" : undefined}
                className={`h-12 w-full rounded-lg border bg-white pl-11 pr-4 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50 lg:h-[50px] ${
                  errors.email ? "border-red-400" : "border-[#e5e7eb]"
                }`}
              />
            )}
          />
        </div>

        {errors.email && (
          <p
            id="forgot-email-error"
            className="mt-1.5 text-xs text-red-500"
          >
            {errors.email.message}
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
        disabled={isLoading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70 lg:h-[50px]"
      >
        {isLoading ? (
          <>
            <LoaderCircle
              size={18}
              aria-hidden="true"
              className="animate-spin"
            />
            Sending...
          </>
        ) : (
          "Send Reset Code"
        )}
      </button>

      <div className="pt-1 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Sign In
        </Link>
      </div>

      <div className="border-t border-[#f1f5f9] pt-6 text-center text-sm text-[#4b5563]">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary transition hover:underline"
        >
          Sign In
        </Link>
      </div>
    </form>
  );
}
