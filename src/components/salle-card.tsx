"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Tv, Mic, Snowflake, Tablet } from "lucide-react";
import { formatPrice, salleImageSrc } from "@/lib/utils";
import type { Salle } from "@/types";
import Link from "next/link";

const iconMap: Record<string, React.ElementType> = {
  "fa-microphone": Mic,
  "fa-television": Tv,
  "fa-tablet": Tablet,
  "fa-snowflake-o": Snowflake,
};

interface SalleCardProps {
  salle: Salle;
}

export function SalleCard({ salle }: SalleCardProps) {
  return (
    <Card className="overflow-hidden card-hover">
      <div className="relative h-48 bg-gradient-to-br from-primary/20 to-secondary/20">
        {salleImageSrc(salle.image_principale, salle.image_mimetype) ? (
          <img
            src={salleImageSrc(salle.image_principale, salle.image_mimetype)!}
            alt={salle.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Mic className="h-16 w-16 text-primary/30" />
          </div>
        )}
        <div className="absolute top-3 right-3 bg-accent text-white px-3 py-1 rounded-full text-sm font-medium">
          {formatPrice(salle.tarif_horaire)}/h
        </div>
      </div>
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold text-primary mb-2">{salle.name}</h3>
        <div className="flex items-center gap-2 text-muted-foreground mb-4">
          <Users className="h-4 w-4" />
          <span className="text-sm">
            {salle.capacite_min} - {salle.capacite_max} personnes
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {salle.equipements.map((equip, index) => {
            const Icon = iconMap[equip.icon] || Mic;
            return (
              <div
                key={index}
                className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-xs"
              >
                <Icon className="h-3 w-3" />
                <span>
                  {equip.quantite} {equip.type}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button asChild className="w-full" variant="secondary">
          <Link href={`/reservation?salle=${salle.id}`}>Réserver cette salle</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
