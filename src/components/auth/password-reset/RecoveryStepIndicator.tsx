import { Check, KeyRound, Lock, Mail } from "lucide-react";

const steps = [
  { label: "Enter your email", icon: Mail },
  { label: "Verify reset code", icon: KeyRound },
  { label: "Create a new password", icon: Lock },
] as const;

type Props = {
  currentStep: 1 | 2 | 3;
};

export default function RecoveryStepIndicator({ currentStep }: Props) {
  return (
    <ol
      aria-label="Password reset progress"
      className="mx-auto flex w-full max-w-[380px] items-center"
    >
      {steps.map((step, index) => {
        const number = index + 1;
        const isActive = number === currentStep;
        const isComplete = number < currentStep;
        const Icon = isComplete ? Check : step.icon;

        return (
          <li
            key={step.label}
            className={`flex items-center ${index === 0 ? "" : "flex-1"}`}
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`mx-2 h-px flex-1 ${
                  number <= currentStep ? "bg-primary" : "bg-[#e5e7eb]"
                }`}
              />
            )}

            <span
              aria-current={isActive ? "step" : undefined}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full lg:h-10 lg:w-10 ${
                isActive || isComplete
                  ? "bg-primary text-white"
                  : "bg-[#f1f5f9] text-[#9ca3af]"
              }`}
            >
              <span className="sr-only">
                {`Step ${number}: ${step.label}${
                  isActive ? ", current step" : ""
                }`}
              </span>

              <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
            </span>
          </li>
        );
      })}
    </ol>
  );
}
