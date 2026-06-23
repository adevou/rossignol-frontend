import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function salleImageSrc(
  imageBase64: string | null | undefined,
  mimetype?: string | null
): string | null {
  if (!imageBase64) return null;
  return `data:${mimetype || "image/jpeg"};base64,${imageBase64}`;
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
  const cleaned = phone.replace(/[\s\-.()]/g, "");
  if (cleaned.startsWith("+")) {
    return cleaned;
  }
  if (cleaned.startsWith("00")) {
    return `+${cleaned.slice(2)}`;
  }
  if (cleaned.startsWith("228")) {
    return `+${cleaned}`;
  }
  return `+228${cleaned.replace(/^0+/, "")}`;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
  const cleaned = parsePhoneNumber(phone);
  return /^\+[1-9]\d{7,14}$/.test(cleaned);
}

export function formatPhoneDisplay(phone: string): string {
  const cleaned = parsePhoneNumber(phone);
  const match = cleaned.match(/^(\+\d{1,3})(\d+)$/);
  if (!match) return phone;
  const [, dial, rest] = match;
  return `${dial} ${rest.replace(/(\d{2})(?=\d)/g, "$1 ").trim()}`;
}
