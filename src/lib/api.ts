import type {
  ApiResponse,
  Salle,
  Circonstance,
  Reservation,
  CreateReservationPayload,
  CreneauOccupe,
  Disponibilite,
  PaymentSession,
  CreneauxStatus,
  WhatsAppEntry,
} from "@/types";

// Uses Next.js proxy - all requests go through /api/v1 which is rewritten to Odoo backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1";

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: {
          code: data.error?.code || "UNKNOWN",
          message: data.error?.message,
        },
      };
    }

    return data;
  } catch {
    return {
      success: false,
      error: {
        message: "Connexion impossible. Vérifiez votre réseau et réessayez.",
        code: "NETWORK_ERROR",
      },
    };
  }
}

// Salles
export async function getSalles(): Promise<ApiResponse<{ salles: Salle[]; count: number }>> {
  return fetchApi("/salles");
}

export async function getSalle(id: number): Promise<ApiResponse<{ salle: Salle }>> {
  return fetchApi(`/salles/${id}`);
}

export async function getSalleCreneaux(
  salleId: number,
  dateDebut: string,
  dateFin: string,
  excludeSessionId?: string
): Promise<
  ApiResponse<{
    salle_id: number;
    periode: { date_debut: string; date_fin: string };
    horaires_ouverture: Record<number, { heure_ouverture: number; heure_fermeture: number }>;
    creneaux_occupes: CreneauOccupe[];
    derniere_maj?: string | null;
  }>
> {
  const params = new URLSearchParams({ date_debut: dateDebut, date_fin: dateFin });
  if (excludeSessionId) {
    params.set("exclude_session_id", excludeSessionId);
  }
  return fetchApi(`/salles/${salleId}/creneaux?${params}`);
}

export async function checkDisponibilite(
  salleId: number,
  dateDebut: string,
  dateFin: string,
  sessionId?: string
): Promise<
  ApiResponse<{
    disponible: boolean;
    salle: { id: number; name: string; tarif_horaire: number };
    creneau: {
      date_debut: string;
      date_fin: string;
      duree_heures: number;
      montant_total: number;
    };
  }>
> {
  return fetchApi(`/salles/${salleId}/check-disponibilite`, {
    method: "POST",
    body: JSON.stringify({
      date_debut: dateDebut,
      date_fin: dateFin,
      session_id: sessionId,
    }),
  });
}

export async function holdSlot(
  salleId: number,
  sessionId: string,
  dateDebut: string,
  dateFin: string
): Promise<
  ApiResponse<{
    held: boolean;
    expires_in_seconds: number;
    message: string;
  }>
> {
  return fetchApi(`/salles/${salleId}/hold`, {
    method: "POST",
    body: JSON.stringify({
      session_id: sessionId,
      date_debut: dateDebut,
      date_fin: dateFin,
    }),
  });
}

export async function releaseSlot(
  salleId: number,
  sessionId: string
): Promise<ApiResponse<{ message: string }>> {
  return fetchApi(`/salles/${salleId}/hold`, {
    method: "DELETE",
    body: JSON.stringify({ session_id: sessionId }),
  });
}

export async function getWsSubscribeToken(
  salleId: number
): Promise<
  ApiResponse<{
    token: string;
    salle_id: number;
    expires_at: number;
    ws_url: string;
  }>
> {
  return fetchApi(`/ws/subscribe-token?salle_id=${salleId}`);
}

export async function getSalleDisponibilites(
  salleId: number
): Promise<ApiResponse<{ salle_id: number; disponibilites: Disponibilite[] }>> {
  return fetchApi(`/salles/${salleId}/disponibilites`);
}

// WhatsApp réservation
export async function getWhatsAppEntry(): Promise<ApiResponse<WhatsAppEntry>> {
  return fetchApi("/whatsapp/entry");
}

// OTP / Vérification booking
export async function getOtpRequired(): Promise<
  ApiResponse<{
    otp_required: boolean;
    whatsapp_available: boolean;
  }>
> {
  return fetchApi("/otp/required");
}

export async function sendOtp(
  phone: string,
  channel: "sms" | "whatsapp"
): Promise<
  ApiResponse<{
    phone: string;
    expires_in_seconds: number;
  }>
> {
  return fetchApi("/otp/send", {
    method: "POST",
    body: JSON.stringify({ phone, channel }),
  });
}

export async function verifyOtp(
  phone: string,
  code: string
): Promise<
  ApiResponse<{
    phone: string;
    verification_token: string;
    expires_at: number;
  }>
> {
  return fetchApi("/otp/verify", {
    method: "POST",
    body: JSON.stringify({ phone, code }),
  });
}

// Circonstances
export async function getCirconstances(): Promise<
  ApiResponse<{ circonstances: Circonstance[] }>
> {
  return fetchApi("/circonstances");
}

// Réservations
export async function createReservation(
  payload: CreateReservationPayload
): Promise<ApiResponse<{ reservation: Reservation; message: string }>> {
  return fetchApi("/reservations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getReservationByReference(
  reference: string
): Promise<ApiResponse<{ reservation: Reservation }>> {
  return fetchApi(`/reservations/${reference}`);
}

export async function cancelReservation(
  reference: string,
  motif?: string
): Promise<ApiResponse<{ reservation: Reservation; message: string; warning?: string }>> {
  return fetchApi(`/reservations/${reference}/cancel`, {
    method: "POST",
    body: JSON.stringify({ motif }),
  });
}

// Paiement (WhatsApp / Mobile Money)
export async function getPayment(
  reference: string
): Promise<
  ApiResponse<{
    payment: PaymentSession;
    creneaux_status: CreneauxStatus | null;
    paygate_enabled?: boolean;
  }>
> {
  return fetchApi(`/payments/${reference}`);
}

export async function initiatePaygatePayment(
  reference: string,
  payload: {
    payment_method: "flooz" | "tmoney";
    payer_phone: string;
  }
): Promise<
  ApiResponse<{
    payment: PaymentSession;
    paygate: import("@/types").PaygateInitiateResult;
    message: string;
  }>
> {
  return fetchApi(`/payments/${reference}/initiate`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function confirmPayment(
  reference: string,
  payload: {
    payment_method: "flooz" | "tmoney" | "demo";
    payer_phone?: string;
  }
): Promise<ApiResponse<{ payment: PaymentSession; message: string }>> {
  return fetchApi(`/payments/${reference}/confirm`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
