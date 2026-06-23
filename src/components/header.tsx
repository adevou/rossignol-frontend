"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Home, MapPin, Calendar, MessageCircle } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="flex items-center group">
          <Image
            src="/logo-color.png"
            alt="Rossignol Karaoke"
            width={180}
            height={50}
            className="h-10 sm:h-12 w-auto object-contain"
            priority
          />
        </Link>
        <nav className="ml-auto flex items-center space-x-2 sm:space-x-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors px-2 py-1.5 rounded-md hover:bg-muted/50"
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">Accueil</span>
          </Link>
          <Link
            href="/contact"
            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors px-2 py-1.5 rounded-md hover:bg-muted/50"
          >
            <MapPin className="h-4 w-4" />
            <span className="hidden sm:inline">Contact</span>
          </Link>
          <Button asChild size="sm" variant="outline" className="hidden md:inline-flex">
            <Link href="/reservation/whatsapp" className="flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4 text-green-600" />
              <span>WhatsApp</span>
            </Link>
          </Button>
          <Button asChild size="sm" className="bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90">
            <Link href="/reservation" className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>Réserver</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
