"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  CircleCheck,
  LoaderCircle,
  Shield,
} from "lucide-react";

import { usePasswordRecovery } from "@/context/PasswordRecoveryContext";
import {
  verifyResetCodeSchema,
  type VerifyResetCodeFormValues,
} from "@/schemas/password-reset.schema";
import { forgotPassword, verifyResetCode } from "@/services/auth.service";

type Status = { type: "success" | "error"; message: string } | null;

export default function VerifyResetCodeForm({ email }: { email: string }) {
  const router = useRouter();
  const { clearRecovery, markVerified } = usePasswordRecovery();
  const [status, setStatus] = useState<Status>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inFlightRef = useRef(false);
  const resendRef = useRef(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyResetCodeFormValues>({
    resolver: zodResolver(verifyResetCodeSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      code: "",
    },
  });

  const isBusy = isLoading || isResending;

  async function onSubmit(values: VerifyResetCodeFormValues) {
    if (inFlightRef.current || resendRef.current) return;

    inFlightRef.current = true;
    setIsLoading(true);
    setStatus(null);

    try {
      await verifyResetCode({ resetCode: values.code.trim() });

      markVerified();

      setStatus({
        type: "success",
        message: "Code verified successfully.",
      });

      router.push("/reset-password");
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to verify the code. Please try again.",
      });
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (inFlightRef.current || resendRef.current) return;

    resendRef.current = true;
    setIsResending(true);
    setStatus(null);

    try {
      await forgotPassword({ email });

      setStatus({
        type: "success",
        message: "A new verification code has been sent to your email.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to resend the code. Please try again.",
      });
    } finally {
      resendRef.current = false;
      setIsResending(false);
    }
  }

  function handleChangeEmail() {
    clearRecovery();
    router.push("/forgot-password");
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
        <label
          htmlFor="reset-code"
          className="mb-2 block text-[13px] font-semibold text-[#374151] sm:text-sm"
        >
          Verification Code
        </label>

        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <input
              {...field}
              onChange={(event) => {
                field.onChange(
                  event.target.value.replace(/\D/g, "").slice(0, 6),
                );
                setStatus(null);
              }}
              id="reset-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="••••••"
              disabled={isBusy}
              aria-invalid={Boolean(errors.code)}
              aria-describedby={errors.code ? "reset-code-error" : undefined}
              className={`h-12 w-full rounded-lg border bg-white pl-[0.65em] pr-4 text-center text-lg font-semibold tracking-[0.65em] text-[#111827] outline-none transition placeholder:text-[#c3c9d4] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50 lg:h-[50px] ${
                errors.code ? "border-red-400" : "border-[#e5e7eb]"
              }`}
            />
          )}
        />

        {errors.code && (
          <p id="reset-code-error" className="mt-1.5 text-xs text-red-500">
            {errors.code.message}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-3">
          <Shield
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
            className="shrink-0 text-[#94a3b8]"
          />

          <p className="text-[13px] text-[#6b7280] sm:text-sm">
            Didn&apos;t receive the code?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={isBusy}
              className="font-semibold text-primary transition hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResending ? "Sending..." : "Resend Code"}
            </button>
          </p>
        </div>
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
            Verifying...
          </>
        ) : (
          "Verify Code"
        )}
      </button>

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={handleChangeEmail}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4b5563] transition hover:text-primary"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Change email address
        </button>
      </div>
    </form>
  );
}
