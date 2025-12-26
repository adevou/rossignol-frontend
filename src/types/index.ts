export interface Equipement {
  type: string;
  quantite: number;
  icon: string;
}

export interface SalleImage {
  id: number;
  image: string | null;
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
  type: 'reservation' | 'fermeture';
  reference?: string;
  motif?: string;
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
}
