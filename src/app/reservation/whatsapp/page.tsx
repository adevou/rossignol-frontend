"use client";

import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { WhatsAppReservationEntry } from "@/components/whatsapp-reservation-entry";

export default function WhatsAppReservationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <main className="container flex-1 py-8 md:py-12">
        <div className="mb-8">
          <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
            <Link href="/reservation">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Autres modes de réservation
            </Link>
          </Button>

          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
              <MessageCircle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-primary">
                Réserver via WhatsApp
              </h1>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Scannez le QR code pour ouvrir WhatsApp avec notre assistant.
                Confirmez votre session Rossignol Karaoké, puis réservez via le
                menu numéroté — sans préfixe à chaque message.
              </p>
            </div>
          </div>
        </div>

        <WhatsAppReservationEntry />
      </main>

      <Footer />
    </div>
  );
}