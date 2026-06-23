"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageCircle, Phone, ShieldCheck, Smartphone } from "lucide-react";
import { IntlPhoneInput } from "@/components/intl-phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioCardGroup } from "@/components/ui/radio-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getOtpRequired, sendOtp, verifyOtp } from "@/lib/api";
import { getPublicErrorMessage } from "@/lib/errors";
import { formatPhoneDisplay } from "@/lib/utils";

const VERIFICATION_KEY = "rossignol-booking-verification";

export type BookingVerification = {
  phone: string;
  verification_token: string;
  expires_at: number;
};

export function getStoredVerification(): BookingVerification | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(VERIFICATION_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as BookingVerification;
    if (data.expires_at * 1000 < Date.now()) {
      sessionStorage.removeItem(VERIFICATION_KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function storeVerification(data: BookingVerification) {
  sessionStorage.setItem(VERIFICATION_KEY, JSON.stringify(data));
}

interface PhoneVerificationProps {
  onVerified: (data: BookingVerification) => void;
}

export function PhoneVerification({ onVerified }: PhoneVerificationProps) {
  const [fullPhone, setFullPhone] = useState("");
  const [phoneValid, setPhoneValid] = useState(false);
  const [channel, setChannel] = useState<"sms" | "whatsapp">("sms");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whatsappAvailable, setWhatsappAvailable] = useState(false);
  const [otpRequired, setOtpRequired] = useState(true);

  useEffect(() => {
    const stored = getStoredVerification();
    if (stored) {
      onVerified(stored);
      return;
    }

    getOtpRequired().then((res) => {
      if (res.success && res.data) {
        setOtpRequired(res.data.otp_required);
        setWhatsappAvailable(res.data.whatsapp_available);
        if (!res.data.otp_required) {
          onVerified({
            phone: "",
            verification_token: "bypass",
            expires_at: Math.floor(Date.now() / 1000) + 3600,
          });
        }
      }
    });
  }, [onVerified]);

  const handleSendOtp = async () => {
    setLoading(true);
    setError(null);
    const result = await sendOtp(fullPhone, channel);
    setLoading(false);
    if (result.success) {
      setStep("code");
    } else {
      setError(getPublicErrorMessage(result.error, "Impossible d'envoyer le code. Réessayez."));
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    setError(null);
    const result = await verifyOtp(fullPhone, code);
    setLoading(false);
    if (result.success && result.data) {
      const verification: BookingVerification = {
        phone: result.data.phone,
        verification_token: result.data.verification_token,
        expires_at: result.data.expires_at,
      };
      storeVerification(verification);
      onVerified(verification);
    } else {
      setError(getPublicErrorMessage(result.error, "Code incorrect ou expiré."));
    }
  };

  if (!otpRequired) return null;

  return (
    <Card className="border border-secondary/25 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl">
          <ShieldCheck className="h-5 w-5 text-secondary" />
          Vérification sécurisée
        </CardTitle>
        <CardDescription className="text-base">
          Confirmez votre numéro avant de réserver. Choisissez SMS ou WhatsApp.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {step === "phone" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="verification-phone" className="text-base">
                Téléphone
              </Label>
              <IntlPhoneInput
                id="verification-phone"
                value={fullPhone}
                invalid={!phoneValid && fullPhone.length > 0}
                onChange={(phone) => {
                  setFullPhone(phone.e164);
                  setPhoneValid(phone.isValid);
                }}
              />
              {!phoneValid && fullPhone.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Sélectionnez votre pays, puis saisissez votre numéro mobile.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-base">Recevoir le code par</Label>
              <RadioCardGroup
                columns={2}
                value={channel}
                onChange={(next) => setChannel(next as "sms" | "whatsapp")}
                options={[
                  {
                    value: "sms",
                    label: "SMS",
                    icon: <Smartphone className="h-6 w-6" />,
                  },
                  {
                    value: "whatsapp",
                    label: "WhatsApp",
                    icon: <MessageCircle className="h-6 w-6" />,
                    disabled: !whatsappAvailable,
                  },
                ]}
              />
            </div>

            <Button
              variant="secondary"
              className="w-full h-12 text-base font-semibold"
              onClick={handleSendOtp}
              disabled={loading || !phoneValid}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <Phone className="h-5 w-5 mr-2" />
              )}
              Envoyer le code
            </Button>
          </>
        )}

        {step === "code" && (
          <>
            <p className="text-sm text-muted-foreground">
              Code envoyé par {channel === "sms" ? "SMS" : "WhatsApp"} au{" "}
              {formatPhoneDisplay(fullPhone)}
            </p>
            <div className="space-y-2">
              <Label>Code à 6 chiffres</Label>
              <Input
                className="h-14 text-center text-2xl tracking-[0.5em] font-mono"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep("phone")} disabled={loading}>
                Retour
              </Button>
              <Button
                variant="secondary"
                className="flex-1 h-12"
                onClick={handleVerify}
                disabled={loading || code.length !== 6}
              >
                {loading && <Loader2 className="h-5 w-5 animate-spin mr-2" />}
                Valider
              </Button>
            </div>
          </>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}