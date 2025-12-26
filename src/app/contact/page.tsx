"use client";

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
import {
  Phone,
  Mail,
  MapPin,
  Instagram,
  Clock,
  Navigation,
} from "lucide-react";
import Link from "next/link";

export default function ContactPage() {
  // Rossignol Karaoke exact coordinates from Google Maps
  const lat = 6.1890569;
  const lng = 1.2395867;
  const placeId = "ChIJN39mdstjIxARr6IUKS2EVxQ";
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${placeId}`;

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-16 bg-gradient-to-r from-primary via-secondary to-accent text-white overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2" />

          <div className="container relative z-10">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Contactez-nous
              </h1>
              <p className="text-lg text-white/90">
                Une question ? Besoin d&apos;informations ? Notre équipe est là
                pour vous aider. N&apos;hésitez pas à nous contacter !
              </p>
            </div>
          </div>
        </section>

        <div className="container py-12">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Contact Info */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" />
                    Téléphone
                  </CardTitle>
                  <CardDescription>
                    Appelez-nous pour toute question ou réservation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <a
                    href="tel:+22870800707"
                    className="text-2xl font-bold text-primary hover:text-secondary transition-colors"
                  >
                    +228 70 80 07 07
                  </a>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    Email
                  </CardTitle>
                  <CardDescription>
                    Écrivez-nous pour des demandes spéciales
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <a
                    href="mailto:lerossignolkaraoke@gmail.com"
                    className="text-lg font-medium text-primary hover:text-secondary transition-colors break-all"
                  >
                    lerossignolkaraoke@gmail.com
                  </a>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Instagram className="h-5 w-5 text-primary" />
                    Réseaux sociaux
                  </CardTitle>
                  <CardDescription>
                    Suivez-nous pour les dernières actualités
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <a
                    href="https://instagram.com/LeRossignolKaraoke"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-lg font-medium text-primary hover:text-secondary transition-colors"
                  >
                    <Instagram className="h-5 w-5" />
                    @LeRossignolKaraoke
                  </a>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Horaires d&apos;ouverture
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Lundi - Jeudi</span>
                    <span className="font-medium">15h00 - 00h00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Vendredi - Samedi
                    </span>
                    <span className="font-medium">15h00 - 02h00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dimanche</span>
                    <span className="font-medium">15h00 - 00h00</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Map Section */}
            <div className="space-y-6">
              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Notre adresse
                  </CardTitle>
                  <CardDescription>
                    Kégué, à 200m de l&apos;Hôtel O&apos;Balkan - Lomé, Togo
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Google Maps Embed */}
                  <div className="relative w-full h-[400px] bg-muted">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.3!2d1.2370118!3d6.1890622!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1023e3cb67767f37%3A0x1457842d2914a2af!2sLe%20Rossignol%20Karaok%C3%A9!5e0!3m2!1sfr!2stg!4v1"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0"
                      title="Localisation Le Rossignol Karaoke"
                    />
                  </div>
                </CardContent>
              </Card>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button
                  size="lg"
                  className="w-full bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90"
                >
                  <Navigation className="h-5 w-5 mr-2" />
                  Obtenir l&apos;itinéraire
                </Button>
              </a>

              <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-bold text-primary mb-2">
                    Prêt à chanter ?
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Réservez votre salle dès maintenant et vivez une expérience
                    karaoké inoubliable !
                  </p>
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90"
                  >
                    <Link href="/reservation">Réserver une salle</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
