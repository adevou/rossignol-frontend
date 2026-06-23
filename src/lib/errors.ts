/** Messages affichés côté client — jamais de détails techniques ni fournisseurs. */

type ApiError = { message?: string; code?: string } | undefined;

const BY_CODE: Record<string, string> = {
  OTP_SEND_FAILED: "Impossible d'envoyer le code. Réessayez ou choisissez un autre moyen de réception.",
  OTP_INVALID: "Code incorrect ou expiré.",
  VERIFICATION_REQUIRED: "Veuillez confirmer votre numéro avant de réserver.",
  PAYMENT_FAILED: "Paiement impossible. Réessayez ou contactez-nous.",
  CONFLICT: "Ce créneau n'est plus disponible.",
  NETWORK_ERROR: "Connexion impossible. Vérifiez votre réseau et réessayez.",
  INTERNAL_ERROR: "Service temporairement indisponible. Réessayez plus tard.",
};

export function getPublicErrorMessage(
  error: ApiError,
  fallback = "Une erreur est survenue. Réessayez."
): string {
  if (error?.code && BY_CODE[error.code]) {
    return BY_CODE[error.code];
  }
  return fallback;
}