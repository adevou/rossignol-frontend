"use client";

import { cn } from "@/lib/utils";
import { Check, Cake, Wine, Users, Heart, PartyPopper, Star } from "lucide-react";
import type { Circonstance } from "@/types";

const iconMap: Record<string, React.ElementType> = {
  "fa-birthday-cake": Cake,
  "fa-glass": Wine,
  "fa-users": Users,
  "fa-heart": Heart,
  "fa-female": PartyPopper,
  "fa-male": PartyPopper,
  "fa-star": Star,
};

// Use Rossignol brand colors: Bleu nuit #1a1a4e, Violet #6b4de6, Magenta #e91e8c
const colorMap: Record<string, string> = {
  "Anniversaire": "from-accent to-secondary", // Magenta to Violet
  "Afterwork": "from-secondary to-primary", // Violet to Bleu nuit
  "Team Building": "from-primary to-secondary", // Bleu nuit to Violet
  "Date": "from-accent/80 to-accent", // Magenta shades
  "EVJF": "from-accent to-secondary", // Magenta to Violet
  "EVJG": "from-primary to-secondary", // Bleu nuit to Violet
  "Autre": "from-primary/60 to-primary", // Bleu nuit shades
};

interface CirconstanceSelectorProps {
  circonstances: Circonstance[];
  value?: string;
  onChange: (value: string | undefined) => void;
  className?: string;
}

export function CirconstanceSelector({
  circonstances,
  value,
  onChange,
  className,
}: CirconstanceSelectorProps) {
  return (
    <div className={cn("grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3", className)}>
      {circonstances.map((circonstance) => {
        const isSelected = value === circonstance.id.toString();
        const Icon = iconMap[circonstance.icon] || Star;
        const gradient = colorMap[circonstance.name] || "from-primary to-secondary";

        return (
          <button
            key={circonstance.id}
            type="button"
            onClick={() => {
              if (isSelected) {
                onChange(undefined);
              } else {
                onChange(circonstance.id.toString());
              }
            }}
            className={cn(
              "relative flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200",
              "hover:shadow-md hover:-translate-y-0.5",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
              isSelected
                ? "border-transparent shadow-lg"
                : "border-muted bg-background hover:border-primary/30"
            )}
          >
            {/* Background gradient when selected */}
            {isSelected && (
              <div
                className={cn(
                  "absolute inset-0 rounded-xl bg-gradient-to-br opacity-10",
                  gradient
                )}
              />
            )}

            {/* Selected indicator */}
            {isSelected && (
              <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                <Check className="h-3 w-3 text-white" />
              </div>
            )}

            {/* Icon */}
            <div
              className={cn(
                "h-12 w-12 rounded-full flex items-center justify-center mb-2 transition-all duration-200",
                isSelected
                  ? `bg-gradient-to-br ${gradient} text-white shadow-md`
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
            </div>

            {/* Label */}
            <span
              className={cn(
                "text-sm font-medium text-center transition-colors",
                isSelected ? "text-primary" : "text-foreground"
              )}
            >
              {circonstance.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
