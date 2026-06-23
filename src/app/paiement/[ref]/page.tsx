"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Clock,
  MapPin,
  Users,
  RefreshCw,
  Smartphone,
} from "lucide-react";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getPayment, confirmPayment, initiatePaygatePayment } from "@/lib/api";
import { getPublicErrorMessage } from "@/lib/errors";
import { cn, formatPrice, formatDuration } from "@/lib/utils";

const POLL_INTERVAL = 5000;

type PaymentMethod = "flooz" | "tmoney" | "demo";

export default function PaiementPage() {
  const params = useParams();
  const reference = typeof params.ref === "string" ? params.ref : "";
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [method, setMethod] = useState<PaymentMethod>("flooz");
  const [payerPhone, setPayerPhone] = useState("");
  const [awaitingPhoneValidation, setAwaitingPhoneValidation] = useState(false);
  const [paygateMessage, setPaygateMessage] = useState<string | null>(null);

  const { data, isLoading, error, isFetching } = useQuery({
    queryKey: ["payment", reference],
    queryFn: () => getPayment(reference),
    enabled: !!reference,
    refetchInterval: (query) => {
      const state = query.state.data?.data?.payment?.state;
      return state === "pending" ? POLL_INTERVAL : false;
    },
  });

  const payment = data?.data?.payment;
  const creneauxStatus = data?.data?.creneaux_status;
  const reservation = payment?.reservation;
  const paygateEnabled =
    data?.data?.paygate_enabled ?? payment?.paygate?.enabled ?? true;

  const initiateMutation = useMutation({
    mutationFn: () =>
      initiatePaygatePayment(reference, {
        payment_method: method as "flooz" | "tmoney",
        payer_phone: payerPhone.trim(),
      }),
    onSuccess: (result) => {
      if (result.success) {
        setAwaitingPhoneValidation(true);
        setPaygateMessage(result.data?.message || result.data?.paygate?.message || null);
        queryClient.invalidateQueries({ queryKey: ["payment", reference] });
        toast({
          title: "Demande envoyée",
          description:
            result.data?.message ||
            "Validez le paiement sur votre téléphone Mobile Money.",
        });
      } else {
        toast({
          title: "Échec du paiement",
          description: getPublicErrorMessage(result.error),
          variant: "destructive",
        });
      }
    },
  });

  const handlePay = () => {
    if (!payerPhone.trim()) {
      toast({
        title: "Numéro requis",
        description: "Entrez le numéro Mobile Money pour payer.",
        variant: "destructive",
      });
      return;
    }
    initiateMutation.mutate();
  };

  if (!reference) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <p className="text-muted-foreground">Lien de paiement invalide.</p>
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

  if (error || !payment || !reservation) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Paiement introuvable</h2>
              <p className="text-muted-foreground">
                Ce lien est invalide ou a expiré.
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (payment.state === "paid") {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50/50 to-background">
        <Header />
        <main className="flex-1 container max-w-lg mx-auto px-4 py-8">
          <Card className="border-green-200">
            <CardHeader className="text-center">
              <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-2" />
              <CardTitle className="text-2xl text-green-800">Paiement reçu</CardTitle>
              <CardDescription>
                Référence {reservation.reference}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <p className="text-muted-foreground">
                Votre réservation est confirmée. Retournez sur WhatsApp pour le récapitulatif.
              </p>
              <div className="rounded-lg bg-muted p-4 text-left text-sm space-y-2">
                <p><strong>{reservation.salle.name}</strong></p>
                <p>
                  {format(new Date(reservation.date_debut), "EEEE d MMMM yyyy 'à' HH:mm", { locale: fr })}
                </p>
                <p>{formatPrice(reservation.montant_total)}</p>
              </div>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (payment.state === "expired" || payment.state === "cancelled") {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <Clock className="h-12 w-12 text-amber-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Lien expiré</h2>
              <p className="text-muted-foreground mb-4">
                Le délai de paiement est dépassé. Retournez sur WhatsApp et tapez{" "}
                <strong>PAYER {reservation.reference}</strong> ou le menu{" "}
                <strong>4</strong> pour obtenir un nouveau lien (créneau revérifié).
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const slotLost = creneauxStatus?.slot_available === false;
  const expiresAt = payment.expires_at ? new Date(payment.expires_at) : null;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-primary/5 to-background">
      <Header />
      <main className="flex-1 container max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Paiement</h1>
          {isFetching && (
            <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground" />
          )}
        </div>

        {slotLost && (
          <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            Ce créneau n&apos;est plus disponible. Retournez sur WhatsApp et tapez{" "}
            <strong>1</strong> pour réserver un autre créneau, ou contactez-nous.
          </div>
        )}

        {(awaitingPhoneValidation || payment.paygate?.state === "pending" || payment.paygate?.state === "processing") && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-medium">Validation sur votre téléphone</p>
            <p className="mt-1">
              {paygateMessage ||
                "Une demande de paiement a été envoyée. Confirmez sur votre application Flooz ou T-Money."}
            </p>
            {payment.paygate?.tx_reference ? (
              <p className="mt-2 text-xs text-amber-800/80">
                Réf. PayGate : {payment.paygate.tx_reference}
              </p>
            ) : null}
          </div>
        )}

        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{reservation.salle.name}</CardTitle>
            <CardDescription>{reservation.reference}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 mt-0.5 text-primary shrink-0" />
              <span>
                {format(new Date(reservation.date_debut), "EEEE d MMMM yyyy", { locale: fr })}
                <br />
                {format(new Date(reservation.date_debut), "HH:mm")} →{" "}
                {format(new Date(reservation.date_fin), "HH:mm")}
                {" "}({formatDuration(reservation.duree)})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <span>{reservation.nb_personnes} personnes</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span>Rossignol Karaoké, Lomé</span>
            </div>
            <div className="pt-2 border-t flex justify-between items-center">
              <span className="font-medium">Total à payer</span>
              <span className="text-xl font-bold text-primary">
                {formatPrice(payment.amount)}
              </span>
            </div>
            {expiresAt && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Lien valide jusqu&apos;à {format(expiresAt, "HH:mm")}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Mobile Money
            </CardTitle>
            <CardDescription>
              {paygateEnabled
                ? "PayGateGlobal — choisissez votre opérateur, puis validez sur votre téléphone."
                : "Mode local — paiement simulé (PayGate non configuré)."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {(["flooz", "tmoney"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={cn(
                    "rounded-lg border-2 p-4 text-center font-medium transition-colors",
                    method === m
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-muted hover:border-primary/50"
                  )}
                >
                  {m === "flooz" ? "Flooz" : "T-Money"}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payer_phone">Numéro {method === "flooz" ? "Flooz" : "T-Money"}</Label>
              <Input
                id="payer_phone"
                type="tel"
                placeholder="+228 XX XX XX XX"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
              />
            </div>

            {paygateEnabled ? (
              <Button
                className="w-full h-12 text-base"
                size="lg"
                onClick={handlePay}
                disabled={initiateMutation.isPending || slotLost}
              >
                {initiateMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <CreditCard className="h-5 w-5 mr-2" />
                    Payer {formatPrice(payment.amount)}
                  </>
                )}
              </Button>
            ) : null}

            {(!paygateEnabled || process.env.NODE_ENV === "development") && (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  confirmPayment(reference, { payment_method: "demo" }).then((result) => {
                    if (result.success) {
                      queryClient.invalidateQueries({ queryKey: ["payment", reference] });
                      toast({ title: "Paiement démo confirmé" });
                    }
                  });
                }}
                disabled={initiateMutation.isPending}
              >
                Paiement démo (dev)
              </Button>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}