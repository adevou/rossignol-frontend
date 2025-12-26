import Image from "next/image";
import { Phone, Mail, MapPin, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-primary via-primary to-secondary text-white">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="mb-4">
              <Image
                src="/logo-white.png"
                alt="Rossignol Karaoke"
                width={160}
                height={45}
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-white/80">
              Votre destination karaoké à Lomé. Des salles privatives pour tous
              vos événements.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Phone className="h-4 w-4 text-accent" />
                </div>
                <a href="tel:+22870800707" className="hover:text-accent transition-colors">
                  +228 70 80 07 07
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-accent" />
                </div>
                <a href="mailto:lerossignolkaraoke@gmail.com" className="hover:text-accent transition-colors">
                  lerossignolkaraoke@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Instagram className="h-4 w-4 text-accent" />
                </div>
                <a
                  href="https://instagram.com/LeRossignolKaraoke"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors"
                >
                  @LeRossignolKaraoke
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Adresse</h3>
            <div className="flex items-start gap-3 text-sm">
              <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="h-4 w-4 text-accent" />
              </div>
              <p className="text-white/80">
                Kégué, à 200m de l&apos;Hôtel O&apos;Balkan
                <br />
                Lomé, Togo
              </p>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-white/20 text-center text-sm text-white/60">
          <p>
            © {new Date().getFullYear()} Rossignol Karaoke. Tous droits
            réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
