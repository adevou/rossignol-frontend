"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

export type { PhoneValue, IntlPhoneInputProps } from "./intl-phone-input-field";

function PhoneInputSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-12 w-full animate-pulse rounded-md border border-input bg-muted/40",
        className
      )}
      aria-hidden
    />
  );
}

export const IntlPhoneInput = dynamic(
  () =>
    import("./intl-phone-input-field").then((mod) => mod.IntlPhoneInputField),
  {
    ssr: false,
    loading: () => <PhoneInputSkeleton />,
  }
);