"use client";

import { cn } from "@/lib/utils";
import { Clock, Check } from "lucide-react";

interface TimeSelectorProps {
  options: string[];
  value?: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: string[];
}

export function TimeSelector({
  options,
  value,
  onChange,
  className,
  disabled = [],
}: TimeSelectorProps) {
  return (
    <div className={cn("grid grid-cols-4 gap-2", className)}>
      {options.map((time) => {
        const isSelected = value === time;
        const isDisabled = disabled.includes(time);

        return (
          <button
            key={time}
            type="button"
            onClick={() => !isDisabled && onChange(time)}
            disabled={isDisabled}
            className={cn(
              "relative flex items-center justify-center py-3 px-4 rounded-lg border-2 transition-all duration-200",
              "hover:border-primary/50 hover:bg-primary/5",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
              isSelected
                ? "border-primary bg-primary text-white shadow-md"
                : "border-muted bg-background",
              isDisabled && "opacity-40 cursor-not-allowed hover:border-muted hover:bg-background"
            )}
          >
            <span className="font-semibold">{time}</span>
            {isSelected && (
              <Check className="h-4 w-4 ml-1" />
            )}
          </button>
        );
      })}
    </div>
  );
}

interface DurationSelectorProps {
  options: { value: string; label: string; price?: number }[];
  value?: string;
  onChange: (value: string) => void;
  className?: string;
  tarifHoraire?: number;
  disabled?: string[];
}

export function DurationSelector({
  options,
  value,
  onChange,
  className,
  tarifHoraire,
  disabled = [],
}: DurationSelectorProps) {
  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("fr-FR").format(amount) + " F";

  return (
    <div className={cn("grid grid-cols-5 gap-2", className)}>
      {options.map((option) => {
        const isSelected = value === option.value;
        const isDisabled = disabled.includes(option.value);
        const price = tarifHoraire
          ? tarifHoraire * parseInt(option.value)
          : option.price;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => !isDisabled && onChange(option.value)}
            disabled={isDisabled}
            className={cn(
              "relative flex flex-col items-center py-3 px-2 rounded-xl border-2 transition-all duration-200",
              "hover:border-primary/50 hover:bg-primary/5 hover:shadow-md",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
              isSelected
                ? "border-primary bg-primary/10 shadow-md"
                : "border-muted bg-background",
              isDisabled && "opacity-40 cursor-not-allowed hover:border-muted hover:bg-background hover:shadow-none"
            )}
          >
            {isSelected && (
              <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                <Check className="h-3 w-3 text-white" />
              </div>
            )}

            <span
              className={cn(
                "text-lg font-bold transition-colors",
                isSelected ? "text-primary" : "text-foreground"
              )}
            >
              {option.label}
            </span>

            {price && (
              <span
                className={cn(
                  "text-xs mt-1 transition-colors",
                  isSelected ? "text-primary/80" : "text-muted-foreground"
                )}
              >
                {formatPrice(price)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
