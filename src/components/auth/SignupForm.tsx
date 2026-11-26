"use client";

import { useRef, useState, type FormEvent } from "react";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, UserPlus } from "lucide-react";

import { signupSchema, type SignupFormValues } from "@/schemas/auth.schema";

import { signup } from "@/services/auth.service";

const inputClass =
  "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50 sm:h-12";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4.5 w-4.5">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.02c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27V6.64H1.29A11.99 11.99 0 0 0 0 12c0 1.94.47 3.77 1.29 5.36l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.64l3.98 3.09C6.22 6.88 8.87 4.77 12 4.77z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4.5 w-4.5">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        fill="#ffffff"
        d="M16.67 15.47l.53-3.47h-3.33V9.75c0-.95.47-1.88 1.96-1.88h1.52V4.92s-1.38-.24-2.7-.24c-2.75 0-4.55 1.67-4.55 4.69v2.63H7.05v3.47h3.05V23a12.1 12.1 0 0 0 3.72 0v-7.53h2.85z"
      />
    </svg>
  );
}

function getPasswordStrength(password: string) {
  if (!password) {
    return { label: "Weak", filled: 0, bar: "bg-[#d1d5db]", text: "text-[#6b7280]" };
  }

  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { label: "Weak", filled: 1, bar: "bg-[#f87171]", text: "text-[#ef4444]" };
  }

  if (score <= 3) {
    return { label: "Medium", filled: 2, bar: "bg-[#fbbf24]", text: "text-[#d97706]" };
  }

  return { label: "Strong", filled: 3, bar: "bg-primary", text: "text-primary" };
}

export default function SignupForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const submissionInFlightRef = useRef(false);

  const {
    control,
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      termsAccepted: false,
    },
  });

  const password = useWatch({ control, name: "password" });
  const passwordStrength = getPasswordStrength(password ?? "");

  async function onSubmit(values: SignupFormValues) {
    if (submissionInFlightRef.current) return;

    submissionInFlightRef.current = true;
    setIsLoading(true);
    setMessage("");
    let keepSubmissionLocked = false;

    try {
      await signup({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        rePassword: values.confirmPassword,
      });

      keepSubmissionLocked = true;
      setMessage("Account created successfully. Redirecting to login...");

      const redirectTo = new URLSearchParams(window.location.search).get(
        "redirect",
      );

      const loginUrl = redirectTo
        ? `/login?redirect=${encodeURIComponent(redirectTo)}`
        : "/login";

      setTimeout(() => {
        router.push(loginUrl);
      }, 1500);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      if (!keepSubmissionLocked) {
        submissionInFlightRef.current = false;
        setIsLoading(false);
      }
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(onSubmit)(event);
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled
          title="Google sign-up is coming soon"
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#e5e7eb] bg-white text-sm font-semibold text-[#374151] disabled:cursor-not-allowed sm:h-12"
        >
          <GoogleIcon />
          Google
        </button>

        <button
          type="button"
          disabled
          title="Facebook sign-up is coming soon"
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#e5e7eb] bg-white text-sm font-semibold text-[#374151] disabled:cursor-not-allowed sm:h-12"
        >
          <FacebookIcon />
          Facebook
        </button>
      </div>

      <div className="flex items-center gap-4">
        <span className="h-px flex-1 bg-[#e5e7eb]" />
        <span className="text-xs font-medium text-[#9ca3af]">or</span>
        <span className="h-px flex-1 bg-[#e5e7eb]" />
      </div>

      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-semibold text-[#374151]"
        >
          Name<span className="text-red-500">*</span>
        </label>

        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <input
              {...field}
              ref={field.ref}
              onChange={field.onChange}
              onBlur={field.onBlur}
              value={field.value}
              id="name"
              type="text"
              placeholder="Ali"
              disabled={isLoading}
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
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-[#374151]"
        >
          Email<span className="text-red-500">*</span>
        </label>

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <input
              {...field}
              ref={field.ref}
              onChange={field.onChange}
              onBlur={field.onBlur}
              value={field.value}
              id="email"
              type="email"
              placeholder="ali@example.com"
              disabled={isLoading}
              aria-invalid={Boolean(errors.email)}
              className={`${inputClass} ${
                errors.email ? "border-red-400" : "border-[#e5e7eb]"
              }`}
            />
          )}
        />

        {errors.email && (
          <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-[#374151]"
        >
          Password<span className="text-red-500">*</span>
        </label>

        <div className="relative">
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                ref={field.ref}
                onChange={field.onChange}
                onBlur={field.onBlur}
                value={field.value}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="create a strong password"
                disabled={isLoading}
                aria-invalid={Boolean(errors.password)}
                style={{ paddingRight: "2.75rem" }}
                className={`${inputClass} ${
                  errors.password ? "border-red-400" : "border-[#e5e7eb]"
                }`}
              />
            )}
          />

          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            disabled={isLoading}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="mt-2.5 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  index < passwordStrength.filled
                    ? passwordStrength.bar
                    : "bg-[#e5e7eb]"
                }`}
              />
            ))}
          </div>

          <span
            className={`w-12 text-right text-xs font-medium ${passwordStrength.text}`}
          >
            {passwordStrength.label}
          </span>
        </div>

        <p className="mt-2 text-[11px] leading-4 text-[#6b7280]">
          Must be at least 8 characters with numbers and symbols
        </p>

        {errors.password && (
          <p className="mt-1.5 text-xs text-red-500">
            {errors.password.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-2 block text-sm font-semibold text-[#374151]"
        >
          Confirm Password<span className="text-red-500">*</span>
        </label>

        <div className="relative">
          <Controller
            name="confirmPassword"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                ref={field.ref}
                onChange={field.onChange}
                onBlur={field.onBlur}
                value={field.value}
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="confirm your password"
                disabled={isLoading}
                aria-invalid={Boolean(errors.confirmPassword)}
                style={{ paddingRight: "2.75rem" }}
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
            onClick={() => setShowConfirmPassword((visible) => !visible)}
            disabled={isLoading}
            aria-label={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
            aria-pressed={showConfirmPassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {errors.confirmPassword && (
          <p className="mt-1.5 text-xs text-red-500">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-semibold text-[#374151]"
        >
          Phone Number<span className="text-red-500">*</span>
        </label>

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <input
              {...field}
              ref={field.ref}
              onChange={field.onChange}
              onBlur={field.onBlur}
              value={field.value}
              id="phone"
              type="tel"
              placeholder="+1 234 567 8900"
              disabled={isLoading}
              aria-invalid={Boolean(errors.phone)}
              className={`${inputClass} ${
                errors.phone ? "border-red-400" : "border-[#e5e7eb]"
              }`}
            />
          )}
        />

        {errors.phone && (
          <p className="mt-1.5 text-xs text-red-500">{errors.phone.message}</p>
        )}
      </div>

      <div className="flex items-start gap-3 pt-1">
        <input
          {...register("termsAccepted")}
          id="terms"
          type="checkbox"
          disabled={isLoading}
          aria-invalid={Boolean(errors.termsAccepted)}
          aria-describedby={errors.termsAccepted ? "terms-error" : undefined}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-[#9ca3af] accent-primary"
        />

        <label htmlFor="terms" className="text-sm leading-6 text-[#374151]">
          I agree to the{" "}
          <span className="font-medium text-primary">Terms of Service</span> and{" "}
          <span className="font-medium text-primary">Privacy Policy</span>
          <span className="text-red-500"> *</span>
        </label>
      </div>
      {errors.termsAccepted && (
        <p id="terms-error" className="-mt-3 text-xs text-red-500" role="alert">
          {errors.termsAccepted.message}
        </p>
      )}

      {message && (
        <p role="status" className="text-center text-sm text-red-500">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? (
          <>
            <LoaderCircle className="h-4.5 w-4.5 animate-spin" />
            Creating account...
          </>
        ) : (
          <>
            <UserPlus className="h-4.5 w-4.5" />
            Create My Account
          </>
        )}
      </button>
    </form>
  );
}
