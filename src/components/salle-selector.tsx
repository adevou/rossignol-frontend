"use client";

import { cn, formatPrice, salleImageSrc } from "@/lib/utils";
import { Check, Users, Mic, Tv, Snowflake, Tablet } from "lucide-react";
import type { Salle } from "@/types";

const iconMap: Record<string, React.ElementType> = {
  "fa-microphone": Mic,
  "fa-television": Tv,
  "fa-tablet": Tablet,
  "fa-snowflake-o": Snowflake,
};

interface SalleSelectorProps {
  salles: Salle[];
  value?: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SalleSelector({
  salles,
  value,
  onChange,
  className,
}: SalleSelectorProps) {
  return (
    <div className={cn("grid gap-4 md:grid-cols-3", className)}>
      {salles.map((salle) => {
        const isSelected = value === salle.id.toString();

        return (
          <button
            key={salle.id}
            type="button"
            onClick={() => onChange(salle.id.toString())}
            className={cn(
              "relative flex flex-col rounded-2xl border-2 overflow-hidden transition-all duration-300",
              "hover:border-primary/50 hover:shadow-lg hover:-translate-y-1",
              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
              isSelected
                ? "border-primary shadow-lg ring-2 ring-primary/20"
                : "border-muted bg-background"
            )}
          >
            {/* Image / Header */}
            <div
              className={cn(
                "relative h-32 flex items-center justify-center transition-colors",
                isSelected
                  ? "bg-gradient-to-br from-primary to-secondary"
                  : "bg-gradient-to-br from-primary/10 to-secondary/10"
              )}
            >
              {salleImageSrc(salle.image_principale, salle.image_mimetype) ? (
                <img
                  src={salleImageSrc(salle.image_principale, salle.image_mimetype)!}
                  alt={salle.name}
                  className={cn(
                    "w-full h-full object-cover transition-opacity",
                    isSelected ? "opacity-80" : "opacity-100"
                  )}
                />
              ) : (
                <Mic
                  className={cn(
                    "h-12 w-12 transition-colors",
                    isSelected ? "text-white" : "text-primary/30"
                  )}
                />
              )}

              {/* Price badge */}
              <div
                className={cn(
                  "absolute top-3 right-3 px-3 py-1 rounded-full text-sm font-bold transition-colors",
                  isSelected
                    ? "bg-white text-primary"
                    : "bg-accent text-white"
                )}
              >
                {formatPrice(salle.tarif_horaire)}/h
              </div>

              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-3 left-3 h-7 w-7 rounded-full bg-white flex items-center justify-center shadow-md">
                  <Check className="h-4 w-4 text-primary" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-4 text-left">
              <h3
                className={cn(
                  "text-lg font-bold mb-1 transition-colors",
                  isSelected ? "text-primary" : "text-foreground"
                )}
              >
                {salle.name}
              </h3>

              {/* Capacity */}
              <div className="flex items-center gap-2 text-muted-foreground mb-3">
                <Users className="h-4 w-4" />
                <span className="text-sm">
                  {salle.capacite_min} - {salle.capacite_max} personnes
                </span>
              </div>

              {/* Equipements */}
              <div className="flex flex-wrap gap-1.5">
                {salle.equipements.slice(0, 4).map((equip, index) => {
                  const Icon = iconMap[equip.icon] || Mic;
                  return (
                    <div
                      key={index}
                      className={cn(
                        "flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-colors",
                        isSelected
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{equip.quantite}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
