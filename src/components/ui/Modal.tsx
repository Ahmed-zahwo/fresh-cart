"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getTransitionDurationMs(element: HTMLElement | null) {
  if (!element) return 0;

  return getComputedStyle(element)
    .transitionDuration.split(",")
    .reduce((longest, duration) => {
      const value = Number.parseFloat(duration);
      const durationMs = duration.trim().endsWith("ms") ? value : value * 1000;
      return Math.max(longest, durationMs);
    }, 0);
}

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  icon,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();
  const [isPresent, setIsPresent] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      let enterFrameId: number | undefined;
      const mountFrameId = window.requestAnimationFrame(() => {
        setIsPresent(true);
        enterFrameId = window.requestAnimationFrame(() =>
          setIsVisible(true),
        );
      });

      return () => {
        window.cancelAnimationFrame(mountFrameId);
        if (enterFrameId !== undefined) {
          window.cancelAnimationFrame(enterFrameId);
        }
      };
    }

    if (!isPresent) return;

    let exitTimeout: number | undefined;
    const exitFrameId = window.requestAnimationFrame(() => {
      setIsVisible(false);
      exitTimeout = window.setTimeout(
        () => setIsPresent(false),
        getTransitionDurationMs(dialogRef.current) + 50,
      );
    });

    return () => {
      window.cancelAnimationFrame(exitFrameId);
      if (exitTimeout !== undefined) window.clearTimeout(exitTimeout);
    };
  }, [isOpen, isPresent]);

  useEffect(() => {
    if (!isOpen || !isPresent) return;

    const dialog = dialogRef.current;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function getFocusableElements() {
      if (!dialog) return [];

      return Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (element) =>
          !element.hasAttribute("disabled") &&
          element.getAttribute("aria-hidden") !== "true",
      );
    }

    const initialFocus = getFocusableElements()[0] ?? dialog;
    initialFocus?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = getFocusableElements();

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog?.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if (
        !dialog?.contains(activeElement) ||
        (event.shiftKey && activeElement === firstElement)
      ) {
        event.preventDefault();
        (event.shiftKey ? lastElement : firstElement).focus();
      } else if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen, isPresent]);

  if (!isPresent) return null;

  return (
    <div
      role="presentation"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-4 transition-opacity motion-ui sm:py-6 ${
        isVisible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      onMouseDown={(event) => {
        if (isOpen && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        style={{
          transitionTimingFunction: isVisible
            ? "var(--ease-enter)"
            : "var(--ease-exit)",
        }}
        className={`my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl outline-none transition-[opacity,transform] motion-emphasis ${
          isVisible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-2 scale-95 opacity-0"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#eef1f4] px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-primary">
                {icon}
              </div>
            )}

            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-bold text-[#0f172a]">
                {title}
              </h2>

              {description && (
                <p
                  id={descriptionId}
                  className="mt-0.5 text-[13px] leading-5 text-gray-500"
                >
                  {description}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
      </div>
    </div>
  );
}
