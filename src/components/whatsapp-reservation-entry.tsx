"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  QrCode,
  Smartphone,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWhatsAppEntry } from "@/lib/api";
import type { WhatsAppFlowStep, WhatsAppTriggerPhrase } from "@/types";
import { cn, formatPhoneDisplay } from "@/lib/utils";

const DEFAULT_FLOW_STEPS: WhatsAppFlowStep[] = [
  {
    number: "1",
    label: "Réserver une salle",
    description:
      "Parcours guidé : salle, date, heure, durée. À la confirmation, référence RES/… avant le paiement.",
  },
  {
    number: "2",
    label: "Voir les salles",
    description: "Liste des salles disponibles et tarifs.",
  },
  {
    number: "3",
    label: "Menu / Aide",
    description: "Réaffiche le menu numéroté à tout moment.",
  },
  {
    number: "4",
    label: "Payer une réservation",
    description:
      "Tapez PAYER ou PAYER RES/2026/00001 — le créneau est revérifié avant le lien Mobile Money.",
  },
];

export function WhatsAppReservationEntry() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [phone, setPhone] = useState("");
  const [waUrl, setWaUrl] = useState("");
  const [tenantName, setTenantName] = useState("Rossignol Karaoké");
  const [prefillMessage, setPrefillMessage] = useState("ROSSIGNOL MENU");
  const [triggerPhrases, setTriggerPhrases] = useState<WhatsAppTriggerPhrase[]>([]);
  const [flowSteps, setFlowSteps] = useState<WhatsAppFlowStep[]>(DEFAULT_FLOW_STEPS);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copiedPhrase, setCopiedPhrase] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadEntry() {
      setLoading(true);
      setError(null);
      try {
        const response = await getWhatsAppEntry();
        if (cancelled) return;

        if (!response.success || !response.data) {
          setError(
            response.error?.message ||
              "Impossible de charger les informations WhatsApp."
          );
          return;
        }

        const entry = response.data;
        setEnabled(entry.enabled);
        setConnected(entry.connected);
        setPhone(entry.phone || "");
        setWaUrl(entry.wa_url || "");
        setTenantName(entry.tenant_name || "Rossignol Karaoké");
        setPrefillMessage(entry.prefill_message || "ROSSIGNOL MENU");
        setTriggerPhrases(entry.trigger_phrases || []);
        setFlowSteps(entry.flow_steps?.length ? entry.flow_steps : DEFAULT_FLOW_STEPS);

        if (entry.wa_url) {
          try {
            const { default: QRCode } = await import("qrcode");
            const dataUrl = await QRCode.toDataURL(entry.wa_url, {
              width: 280,
              margin: 2,
              color: { dark: "#1a1a4e", light: "#ffffff" },
            });
            if (!cancelled) {
              setQrDataUrl(dataUrl);
            }
          } catch {
            if (!cancelled) {
              setQrDataUrl(null);
            }
          }
        } else {
          setQrDataUrl(null);
        }
      } catch {
        if (!cancelled) {
          setError("Connexion impossible. Réessayez dans quelques instants.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadEntry();
    return () => {
      cancelled = true;
    };
  }, []);

  async function copyPhrase(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPhrase(text);
      window.setTimeout(() => setCopiedPhrase(null), 2000);
    } catch {
      setCopiedPhrase(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/30">
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <p className="text-muted-foreground">{error}</p>
          <Button asChild variant="outline">
            <Link href="/reservation">Réserver sur le site web</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!enabled || !connected || !waUrl) {
    return (
      <Card className="border-amber-200 bg-amber-50/50">
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <AlertCircle className="h-10 w-10 text-amber-600" />
          <div>
            <p className="font-medium text-amber-900">
              Réservation WhatsApp temporairement indisponible
            </p>
            <p className="mt-2 text-sm text-amber-800/80">
              Le service est en cours de configuration. Utilisez la réservation en
              ligne ou contactez-nous par téléphone.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/reservation">Réserver en ligne</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="tel:+22870800707">Nous appeler</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
      <Card className="overflow-hidden border-primary/10">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5">
          <CardTitle className="flex items-center gap-2 text-lg">
            <QrCode className="h-5 w-5 text-primary" />
            Étape 1 : Scanner le QR
          </CardTitle>
          <CardDescription>
            Ouvrez WhatsApp sur votre téléphone, puis scannez ce code pour
            contacter l&apos;assistant {tenantName}.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 pt-6">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code WhatsApp ${tenantName}`}
              className="rounded-xl border bg-white p-3 shadow-sm"
              width={280}
              height={280}
            />
          ) : (
            <div className="flex h-[280px] w-[280px] items-center justify-center rounded-xl border bg-muted/40">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {phone ? (
            <p className="text-sm text-muted-foreground">
              Numéro :{" "}
              <span className="font-medium text-foreground">
                {formatPhoneDisplay(phone)}
              </span>
            </p>
          ) : null}

          <Button asChild className="w-full sm:hidden">
            <a href={waUrl} target="_blank" rel="noopener noreferrer">
              <Smartphone className="mr-2 h-4 w-4" />
              Ouvrir WhatsApp
            </a>
          </Button>

          <Button asChild variant="outline" className="hidden w-full sm:inline-flex">
            <a href={waUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              Ouvrir sur cet appareil
            </a>
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageCircle className="h-5 w-5 text-secondary" />
              Étape 2 : Démarrer la session
            </CardTitle>
            <CardDescription>
              Le QR code envoie automatiquement le message recommandé. Sinon,
              copiez l&apos;une de ces commandes dans WhatsApp.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {triggerPhrases.map((phrase, index) => (
              <div
                key={`${phrase.text}-${index}`}
                className="flex flex-col gap-3 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-primary">{phrase.label}</p>
                  <p className="mt-1 font-mono text-sm">{phrase.text}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {phrase.description}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => copyPhrase(phrase.text)}
                >
                  {copiedPhrase === phrase.text ? (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="mr-2 h-4 w-4" />
                      Copier
                    </>
                  )}
                </Button>
              </div>
            ))}

            <div className="rounded-xl border border-dashed border-primary/20 bg-primary/5 p-4">
              <p className="text-sm font-medium text-primary">
                Message recommandé (pré-rempli par le QR)
              </p>
              <p className="mt-2 font-mono text-base">{prefillMessage}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                L&apos;assistant vous demandera si vous êtes prêt à démarrer sur{" "}
                <strong>{tenantName}</strong>. Répondez <strong>1</strong> pour
                confirmer — vous n&apos;aurez plus besoin de préfixer vos
                commandes ensuite.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-green-900">
              <CheckCircle2 className="h-5 w-5" />
              Étape 3 : Menu numéroté & réservation
            </CardTitle>
            <CardDescription className="text-green-900/70">
              Une fois la session confirmée, utilisez le menu à chiffres — sans
              préfixe <strong>ROSSIGNOL</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-green-900/90">
            {flowSteps
              .filter((step) => step.number !== "0")
              .map((step) => (
                <div
                  key={step.number}
                  className="flex gap-3 rounded-lg border border-green-200/60 bg-white/60 p-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-700 text-sm font-bold text-white">
                    {step.number}
                  </span>
                  <div>
                    <p className="font-medium">{step.label}</p>
                    <p className="mt-0.5 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}

            <p className="pt-1">
              L&apos;assistant vous guide pas à pas : salle, date, heure, durée.
              Après confirmation, vous recevez une <strong>référence de réservation</strong>{" "}
              (ex. RES/2026/00001). Tapez <strong>PAYER</strong> pour payer tout de suite,
              ou revenez plus tard avec <strong>PAYER RES/…</strong> — le créneau est
              revérifié avant l&apos;envoi du lien <strong>Mobile Money</strong>.
            </p>
            <p className="text-muted-foreground">
              Pour changer d&apos;établissement : tapez{" "}
              <strong>GLOBAL MENU</strong> dans WhatsApp.
            </p>
            <p className="pt-2 text-muted-foreground">
              Vous préférez réserver sur le site ?{" "}
              <Link href="/reservation" className={cn("font-medium text-primary underline")}>
                Formulaire en ligne
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}