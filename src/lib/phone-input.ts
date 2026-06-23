const COUNTRY_PLACEHOLDERS: Record<string, string> = {
  tg: "90 12 34 56",
  bj: "90 12 34 56",
  ci: "01 23 45 67",
  sn: "70 12 34 56",
  bf: "70 12 34 56",
  ml: "65 12 34 56",
  ne: "90 12 34 56",
  gh: "23 45 67 89",
  ng: "80 12 34 56",
  fr: "06 12 34 56 78",
};

const DEFAULT_PLACEHOLDER = "12 34 56 78";

export function getPhonePlaceholder(iso2?: string | null): string {
  if (!iso2) return DEFAULT_PLACEHOLDER;
  return COUNTRY_PLACEHOLDERS[iso2.toLowerCase()] ?? DEFAULT_PLACEHOLDER;
}

export function formatNationalNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
}

export function getPhoneValidationMessage(
  e164: string,
  nationalNumber: string
): string | null {
  const nationalDigits = nationalNumber.replace(/\D/g, "");
  if (!nationalDigits) return null;

  if (nationalDigits.length < 8) {
    return "Numéro trop court";
  }

  if (!/^\+[1-9]\d{7,14}$/.test(e164)) {
    return "Numéro invalide";
  }

  return null;
}