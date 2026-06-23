"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface RadioCardOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
  disabled?: boolean;
}

interface RadioCardGroupProps {
  options: RadioCardOption[];
  value?: string;
  onChange: (value: string) => void;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
}

export function RadioCardGroup({
  options,
  value,
  onChange,
  className,
  columns = 3,
}: RadioCardGroupProps) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  };

  return (
    <div className={cn("grid gap-3", gridCols[columns], className)}>
      {options.map((option) => (
        <RadioCard
          key={option.value}
          option={option}
          selected={value === option.value}
          onSelect={() => !option.disabled && onChange(option.value)}
        />
      ))}
    </div>
  );
}

interface RadioCardProps {
  option: RadioCardOption;
  selected: boolean;
  onSelect: () => void;
}

function RadioCard({ option, selected, onSelect }: RadioCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={option.disabled}
      className={cn(
        "relative flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200",
        "hover:border-primary/50 hover:bg-primary/5",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        selected
          ? "border-primary bg-primary/10 shadow-md"
          : "border-muted bg-background",
        option.disabled && "opacity-50 cursor-not-allowed hover:border-muted hover:bg-background"
      )}
    >
      {/* Selected indicator */}
      {selected && (
        <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
          <Check className="h-3 w-3 text-white" />
        </div>
      )}

      {/* Badge */}
      {option.badge && (
        <div className="absolute top-2 left-2 px-2 py-0.5 text-xs font-medium rounded-full bg-accent text-white">
          {option.badge}
        </div>
      )}

      {/* Icon */}
      {option.icon && (
        <div
          className={cn(
            "h-12 w-12 rounded-full flex items-center justify-center mb-3 transition-colors",
            selected ? "bg-primary text-white" : "bg-muted text-muted-foreground"
          )}
        >
          {option.icon}
        </div>
      )}

      {/* Label */}
      <span
        className={cn(
          "font-semibold text-center transition-colors",
          selected ? "text-primary" : "text-foreground"
        )}
      >
        {option.label}
      </span>

      {/* Description */}
      {option.description && (
        <span className="text-xs text-muted-foreground text-center mt-1 line-clamp-2">
          {option.description}
        </span>
      )}
    </button>
  );
}

// Compact version for inline selections
interface RadioCardInlineProps {
  options: RadioCardOption[];
  value?: string;
  onChange: (value: string) => void;
  className?: string;
}

export function RadioCardInline({
  options,
  value,
  onChange,
  className,
}: RadioCardInlineProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => {
        const isSelected = value === option.value;
        return (
        <button
          key={option.value}
          type="button"
          onClick={() => !option.disabled && onChange(option.value)}
          disabled={option.disabled}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all duration-200",
            "hover:border-primary/50 hover:bg-primary/5",
            "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
            isSelected
              ? "border-primary bg-primary text-white"
              : "border-muted bg-background text-foreground",
            option.disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {option.icon && <span className="h-4 w-4">{option.icon}</span>}
          <span className="text-sm font-medium">{option.label}</span>
        </button>
      );
      })}
    </div>
  );
}
