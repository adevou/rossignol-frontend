"use client";

import { cn } from "@/lib/utils";
import { Users, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PersonSelectorProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  className?: string;
}

export function PersonSelector({
  value,
  onChange,
  min,
  max,
  className,
}: PersonSelectorProps) {
  const decrease = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const increase = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between p-4 rounded-xl border-2 border-muted bg-background",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Users className="h-6 w-6 text-primary" />
        </div>
        <div>
          <p className="font-semibold text-foreground">Nombre de personnes</p>
          <p className="text-sm text-muted-foreground">
            Entre {min} et {max} personnes
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={decrease}
          disabled={value <= min}
          className="h-10 w-10 rounded-full"
        >
          <Minus className="h-4 w-4" />
        </Button>

        <div className="w-16 text-center">
          <span className="text-2xl font-bold text-primary">{value}</span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={increase}
          disabled={value >= max}
          className="h-10 w-10 rounded-full"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// Compact grid version
interface PersonGridSelectorProps {
  value?: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  className?: string;
}

export function PersonGridSelector({
  value,
  onChange,
  min,
  max,
  className,
}: PersonGridSelectorProps) {
  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((num) => {
        const isSelected = value === num.toString();

        return (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num.toString())}
            className={cn(
              "h-12 w-12 rounded-full border-2 font-semibold transition-all duration-200",
              "hover:border-primary/50 hover:bg-primary/5",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
              isSelected
                ? "border-primary bg-primary text-white shadow-md"
                : "border-muted bg-background text-foreground"
            )}
          >
            {num}
          </button>
        );
      })}
    </div>
  );
}
