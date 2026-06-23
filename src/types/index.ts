export interface Equipement {
  type: string;
  quantite: number;
  icon: string;
}

export interface SalleImage {
  id: number;
  image: string | null;
  mimetype?: string | null;
  description: string;
}

export interface Salle {
  id: number;
  name: string;
  capacite_min: number;
  capacite_max: number;
  tarif_horaire: number;
  description: string;
  equipements: Equipement[];
  image_principale: string | null;
  image_mimetype?: string | null;
  images: SalleImage[];
}

export interface Circonstance {
  id: number;
  name: string;
  description: string;
  icon: string;
}

export interface Client {
  id: number;
  nom: string;
  prenoms: string;
  email: string;
  telephone: string;
  reservation_count: number;
}

export interface ReservationSalle {
  id: number;
  name: string;
  tarif_horaire: number;
}

export interface Reservation {
  id: number;
  reference: string;
  salle: ReservationSalle;
  client: Client | null;
  circonstance: {
    id: number;
    name: string;
  } | null;
  date_debut: string;
  date_fin: string;
  nb_personnes: number;
  duree: number;
  montant_total: number;
  demande_particuliere: string;
  state: 'draft' | 'pending' | 'confirmed' | 'done' | 'cancelled';
  state_label: string;
}

export interface Disponibilite {
  id: number;
  jour_semaine: number;
  jour_label: string;
  heure_ouverture: number;
  heure_fermeture: number;
  heure_ouverture_str: string;
  heure_fermeture_str: string;
}

export interface CreneauOccupe {
  date_debut: string;
  date_fin: string;
  type: 'reservation' | 'fermeture' | 'hold';
  reference?: string;
  motif?: string;
  session_id?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message: string;
    code: string;
  };
}

export interface PaymentSession {
  reference: string;
  state: 'pending' | 'paid' | 'expired' | 'cancelled';
  state_label: string;
  amount: number;
  phone: string;
  payment_method?: 'flooz' | 'tmoney' | 'demo' | null;
  expires_at: string | null;
  paid_at: string | null;
  reservation: Reservation | null;
  paygate?: {
    enabled: boolean;
    state: string | null;
    tx_reference: string | null;
  };
}

export interface PaygateInitiateResult {
  paygate_state: string;
  tx_reference: string | null;
  identifier: string;
  message: string;
  payment_state: string;
}

export interface CreneauxStatus {
  slot_available: boolean;
  derniere_maj?: string | null;
}

export interface WhatsAppTriggerPhrase {
  text: string;
  label: string;
  description: string;
}

export interface WhatsAppFlowStep {
  number: string;
  label: string;
  description: string;
}

export interface WhatsAppEntry {
  enabled: boolean;
  connected: boolean;
  channel?: string;
  phone: string;
  wa_url: string;
  prefill_message: string;
  tenant_code?: string;
  tenant_name?: string;
  trigger_phrases: WhatsAppTriggerPhrase[];
  flow_steps?: WhatsAppFlowStep[];
}

export interface CreateReservationPayload {
  salle_id: number;
  client: {
    prenoms: string;
    nom?: string;
    email: string;
    telephone: string;
  };
  date_debut: string;
  date_fin: string;
  nb_personnes: number;
  circonstance_id?: number;
  demande_particuliere?: string;
  session_id?: string;
  verification_token?: string;
}
