import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("fr-FR").format(price) + " FCFA";
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} à ${formatTime(date)}`;
}

export function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h${m.toString().padStart(2, "0")}`;
}

export function floatToTime(value: number): string {
  const hours = Math.floor(value);
  const minutes = Math.round((value - hours) * 60);
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

export function parsePhoneNumber(phone: string): string {
  // Nettoyer le numéro
  let cleaned = phone.replace(/\s+/g, "").replace(/-/g, "");

  // Ajouter le préfixe +228 si nécessaire
  if (!cleaned.startsWith("+")) {
    if (cleaned.startsWith("228")) {
      cleaned = "+" + cleaned;
    } else if (cleaned.startsWith("00228")) {
      cleaned = "+" + cleaned.slice(2);
    } else {
      cleaned = "+228" + cleaned;
    }
  }

  return cleaned;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
  const cleaned = parsePhoneNumber(phone);
  // Format: +228 suivi de 8 chiffres
  const phoneRegex = /^\+228[0-9]{8}$/;
  return phoneRegex.test(cleaned);
}
