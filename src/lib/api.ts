import type {
  ApiResponse,
  Salle,
  Circonstance,
  Reservation,
  CreateReservationPayload,
  CreneauOccupe,
  Disponibilite,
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
        error: data.error || { message: "Une erreur est survenue", code: "UNKNOWN" },
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error: {
        message: error instanceof Error ? error.message : "Erreur de connexion",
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
  dateFin: string
): Promise<
  ApiResponse<{
    salle_id: number;
    periode: { date_debut: string; date_fin: string };
    horaires_ouverture: Record<number, { heure_ouverture: number; heure_fermeture: number }>;
    creneaux_occupes: CreneauOccupe[];
  }>
> {
  const params = new URLSearchParams({ date_debut: dateDebut, date_fin: dateFin });
  return fetchApi(`/salles/${salleId}/creneaux?${params}`);
}

export async function checkDisponibilite(
  salleId: number,
  dateDebut: string,
  dateFin: string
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
    body: JSON.stringify({ date_debut: dateDebut, date_fin: dateFin }),
  });
}

export async function getSalleDisponibilites(
  salleId: number
): Promise<ApiResponse<{ salle_id: number; disponibilites: Disponibilite[] }>> {
  return fetchApi(`/salles/${salleId}/disponibilites`);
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
