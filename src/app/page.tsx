"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SalleCard } from "@/components/salle-card";
import { Button } from "@/components/ui/button";
import { getSalles } from "@/lib/api";
import { Music, Calendar, Users, Star, Phone, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["salles"],
    queryFn: getSalles,
  });

  const salles = data?.data?.salles || [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-[600px] lg:min-h-[700px] overflow-hidden">
        {/* Background - Full width image with gradient overlay */}
        <div className="absolute inset-0">
          {/* Full background image - positioned to the right */}
          <Image
            src="/hero-bg.jpg"
            alt="Microphone karaoké"
            fill
            className="object-cover object-right"
            priority
          />
          {/* Gradient overlay - smooth transition from brand colors (left) to transparent (right) */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-transparent" />
          {/* Secondary gradient for brand colors on left */}
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/60 via-secondary/30 to-transparent" />
          {/* Accent gradient touch on left */}
          <div className="absolute inset-0 bg-gradient-to-br from-accent/30 via-transparent to-transparent" />
          {/* Dark overlay for mobile text readability */}
          <div className="absolute inset-0 bg-primary/50 lg:bg-transparent" />
        </div>

        {/* Content - positioned on the left */}
        <div className="relative z-10 container h-full">
          <div className="flex items-center h-full min-h-[600px] lg:min-h-[700px]">
            <div className="w-full lg:w-1/2 lg:pr-12 py-16 lg:py-20">
              <div className="max-w-xl">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                  </span>
                  Réservation en ligne disponible
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                  Vivez l&apos;expérience
                  <span className="block text-accent">karaoké</span>
                </h1>

                <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed">
                  Réservez votre salle privative et profitez d&apos;un moment
                  inoubliable entre amis, en famille ou entre collègues à Lomé.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-white text-lg px-8 py-6">
                    <Link href="/reservation">Réserver maintenant</Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="bg-white/10 border-white/30 text-white hover:bg-white/20 text-lg px-8 py-6"
                  >
                    <Link href="/reservation/whatsapp" className="flex items-center gap-2">
                      <MessageCircle className="h-5 w-5" />
                      Réserver via WhatsApp
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="bg-white/10 border-white/30 text-white hover:bg-white/20 text-lg px-8 py-6"
                  >
                    <a href="tel:+22870800707" className="flex items-center gap-2">
                      <Phone className="h-5 w-5" />
                      Nous appeler
                    </a>
                  </Button>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-6 pt-6 border-t border-white/20">
                  <div>
                    <p className="text-3xl font-bold text-white">3</p>
                    <p className="text-white/70 text-sm">Salles privatives</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white">30</p>
                    <p className="text-white/70 text-sm">Personnes max</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white">15K</p>
                    <p className="text-white/70 text-sm">FCFA / heure</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                <Music className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">Salles privatives</h3>
              <p className="text-sm text-muted-foreground">
                Profitez de votre espace en toute intimité
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-secondary/10 text-secondary mb-4">
                <Calendar className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">Réservation 24h/24</h3>
              <p className="text-sm text-muted-foreground">
                Réservez en ligne à tout moment
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent mb-4">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">Jusqu&apos;à 30 personnes</h3>
              <p className="text-sm text-muted-foreground">
                Des salles adaptées à tous les groupes
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                <Star className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-2">Équipement pro</h3>
              <p className="text-sm text-muted-foreground">
                Son et vidéo de qualité professionnelle
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Salles */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-primary mb-4">Nos Salles</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choisissez la salle qui correspond à vos besoins. Chaque salle est
              équipée pour vous offrir une expérience karaoké exceptionnelle.
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-96 bg-muted rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-destructive mb-4">
                Erreur lors du chargement des salles
              </p>
              <Button onClick={() => window.location.reload()}>Réessayer</Button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {salles.map((salle) => (
                <SalleCard key={salle.id} salle={salle} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary via-secondary to-accent text-white relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2" />

        <div className="container text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Prêt à chanter ?</h2>
          <p className="text-white/90 mb-8 max-w-xl mx-auto text-lg">
            Réservez votre salle dès maintenant et préparez-vous à vivre une
            soirée mémorable au Rossignol Karaoke.
          </p>
          <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-6 font-semibold">
            <Link href="/reservation">Réserver une salle</Link>
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
