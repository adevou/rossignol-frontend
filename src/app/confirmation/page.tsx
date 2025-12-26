"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  CheckCircle2,
  Calendar,
  Clock,
  Users,
  MapPin,
  Phone,
  Mail,
  Copy,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getReservationByReference } from "@/lib/api";
import { formatPrice, formatDuration } from "@/lib/utils";

export default function ConfirmationPage() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("ref");
  const { toast } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ["reservation", reference],
    queryFn: () => getReservationByReference(reference || ""),
    enabled: !!reference,
  });

  const reservation = data?.data?.reservation;

  const copyReference = () => {
    if (reference) {
      navigator.clipboard.writeText(reference);
      toast({
        title: "Copié !",
        description: "La référence a été copiée dans le presse-papier",
      });
    }
  };

  if (!reference) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">
                Référence manquante
              </h2>
              <p className="text-muted-foreground mb-4">
                Aucune référence de réservation n&apos;a été fournie.
              </p>
              <Button asChild>
                <Link href="/reservation">Faire une réservation</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">
                Réservation introuvable
              </h2>
              <p className="text-muted-foreground mb-4">
                La réservation avec la référence &quot;{reference}&quot;
                n&apos;a pas été trouvée.
              </p>
              <Button asChild>
                <Link href="/reservation">Faire une réservation</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const dateDebut = new Date(reservation.date_debut);
  const dateFin = new Date(reservation.date_fin);

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Header />

      <main className="flex-1 container py-8">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-primary mb-2">
              Réservation enregistrée !
            </h1>
            <p className="text-muted-foreground">
              Votre demande de réservation a bien été reçue. Vous recevrez une
              confirmation par email sous peu.
            </p>
          </div>

          {/* Reference */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Référence de réservation
                  </p>
                  <p className="text-2xl font-bold text-primary">
                    {reservation.reference}
                  </p>
                </div>
                <Button variant="outline" size="icon" onClick={copyReference}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Reservation Details */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Détails de la réservation</CardTitle>
              <CardDescription>
                Statut:{" "}
                <span
                  className={
                    reservation.state === "confirmed"
                      ? "text-green-600"
                      : reservation.state === "pending"
                      ? "text-yellow-600"
                      : "text-muted-foreground"
                  }
                >
                  {reservation.state_label}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Salle</p>
                    <p className="font-medium">{reservation.salle.name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">
                      {format(dateDebut, "EEEE d MMMM yyyy", { locale: fr })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Horaire</p>
                    <p className="font-medium">
                      {format(dateDebut, "HH:mm")} - {format(dateFin, "HH:mm")} (
                      {formatDuration(reservation.duree)})
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Nombre de personnes
                    </p>
                    <p className="font-medium">
                      {reservation.nb_personnes} personne
                      {reservation.nb_personnes > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              </div>

              {reservation.circonstance && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">Occasion</p>
                  <p className="font-medium">{reservation.circonstance.name}</p>
                </div>
              )}

              {reservation.demande_particuliere && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Demande particulière
                  </p>
                  <p className="font-medium">
                    {reservation.demande_particuliere}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <p className="text-lg font-semibold">Montant total</p>
                  <p className="text-2xl font-bold text-primary">
                    {formatPrice(reservation.montant_total)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Besoin d&apos;aide ?</CardTitle>
              <CardDescription>
                Contactez-nous pour toute question concernant votre réservation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <a
                href="tel:+22870800707"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-5 w-5" />
                <span>+228 70 80 07 07</span>
              </a>
              <a
                href="mailto:lerossignolkaraoke@gmail.com"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Mail className="h-5 w-5" />
                <span>lerossignolkaraoke@gmail.com</span>
              </a>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="outline">
              <Link href="/">Retour à l&apos;accueil</Link>
            </Button>
            <Button asChild>
              <Link href="/reservation">Nouvelle réservation</Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
