"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, addDays, addHours, setHours, setMinutes, startOfDay } from "date-fns";
import { fr } from "date-fns/locale";
import {
  CalendarIcon,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  MapPin,
  Clock,
  Users,
  Sparkles,
  Mail,
  Phone,
  User,
  Mic,
  CreditCard,
  Radio,
  MessageCircle,
} from "lucide-react";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import {
  getSalles,
  getCirconstances,
  getSalleCreneaux,
  checkDisponibilite,
  createReservation,
} from "@/lib/api";
import {
  CRENEAUX_POLL_INTERVAL,
  CRENEAUX_POLL_FAST_INTERVAL,
  buildHourSlots,
  getDisabledDurations,
  getDisabledHours,
  getUnavailableDates,
} from "@/lib/creneaux";
import { useCreneauxWebSocket } from "@/hooks/use-creneaux-websocket";
import { useSlotHold } from "@/hooks/use-slot-hold";
import { getBookingSessionId } from "@/lib/booking-session";
import { getPublicErrorMessage } from "@/lib/errors";
import {
  cn,
  formatPrice,
  formatDuration,
  formatPhoneDisplay,
  parsePhoneNumber,
  salleImageSrc,
} from "@/lib/utils";
import type { Salle, CreateReservationPayload, CreneauOccupe } from "@/types";
import { IntlPhoneInput } from "@/components/intl-phone-input";
import { SalleSelector } from "@/components/salle-selector";
import { CirconstanceSelector } from "@/components/circonstance-selector";
import { TimeSelector, DurationSelector } from "@/components/time-selector";
import { PersonSelector } from "@/components/person-selector";
import {
  PhoneVerification,
  getStoredVerification,
  type BookingVerification,
} from "@/components/phone-verification";

const formSchema = z.object({
  prenoms: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  nom: z.string().optional(),
  email: z.string().email("Adresse email invalide").min(1, "L'email est requis"),
  telephone: z.string().min(8, "Numéro de téléphone invalide"),
  countryCode: z.string().default("+228"),
  salle_id: z.string().min(1, "Veuillez sélectionner une salle"),
  nb_personnes: z.string().min(1, "Veuillez indiquer le nombre de personnes"),
  date: z.date({ required_error: "Veuillez sélectionner une date" }),
  heure_debut: z.string().min(1, "Veuillez sélectionner une heure"),
  duree: z.string().min(1, "Veuillez sélectionner une durée"),
  circonstance_id: z.string().optional(),
  demande_particuliere: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const DUREES = [
  { value: "1", label: "1h" },
  { value: "2", label: "2h" },
  { value: "3", label: "3h" },
  { value: "4", label: "4h" },
  { value: "5", label: "5h" },
];

const DUREE_VALUES = DUREES.map((d) => d.value);
const EMPTY_SALLES: Salle[] = [];
const EMPTY_CRENEAUX: CreneauOccupe[] = [];
const EMPTY_HORAIRES: Record<
  number,
  { heure_ouverture: number; heure_fermeture: number }
> = {};
const EMPTY_UNAVAILABLE_DATES = new Set<string>();

export default function ReservationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [verification, setVerification] = useState<BookingVerification | null>(null);
  const [selectedSalle, setSelectedSalle] = useState<Salle | null>(null);
  const slotLostNotified = useRef(false);
  const prevSalleIdRef = useRef<string>("");
  const bookingSessionId = useMemo(() => getBookingSessionId(), []);

  useEffect(() => {
    const stored = getStoredVerification();
    if (stored) setVerification(stored);
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      salle_id: searchParams.get("salle") || "",
      duree: "1",
      nb_personnes: "",
      countryCode: "+228",
      email: "",
    },
  });

  const watchSalleId = watch("salle_id");
  const watchDate = watch("date");
  const watchHeureDebut = watch("heure_debut");
  const watchDuree = watch("duree");
  const watchNbPersonnes = watch("nb_personnes");
  const watchCirconstanceId = watch("circonstance_id");
  const watchPrenoms = watch("prenoms");
  const watchNom = watch("nom");
  const watchEmail = watch("email");
  const watchTelephone = watch("telephone");
  const watchCountryCode = watch("countryCode");
  const watchDemandeParticuliere = watch("demande_particuliere");

  const verifiedPhone =
    verification?.phone && verification.verification_token !== "bypass"
      ? verification.phone
      : undefined;

  // Queries
  const { data: sallesData, isLoading: isLoadingSalles } = useQuery({
    queryKey: ["salles"],
    queryFn: getSalles,
  });

  const { data: circonstancesData } = useQuery({
    queryKey: ["circonstances"],
    queryFn: getCirconstances,
  });

  const salles = useMemo(
    () => sallesData?.data?.salles ?? EMPTY_SALLES,
    [sallesData]
  );
  const circonstances = circonstancesData?.data?.circonstances || [];

  const salleId = watchSalleId ? parseInt(watchSalleId) : null;
  const dateStr = watchDate ? format(watchDate, "yyyy-MM-dd") : null;
  const slotReady = !!(salleId && watchDate && watchHeureDebut && watchDuree);
  const minDate = useMemo(() => startOfDay(addDays(new Date(), 1)), []);
  const calendrierEndDate = useMemo(() => addDays(minDate, 30), [minDate]);
  const calendrierDebutStr = format(minDate, "yyyy-MM-dd");
  const calendrierFinStr = format(calendrierEndDate, "yyyy-MM-dd");

  const handleCreneauxUpdated = useCallback(() => {
    if (!salleId) return;
    queryClient.invalidateQueries({ queryKey: ["creneaux", salleId] });
    queryClient.invalidateQueries({ queryKey: ["creneaux-calendrier", salleId] });
    queryClient.invalidateQueries({ queryKey: ["disponibilite", salleId] });
  }, [queryClient, salleId]);

  const { connected: wsConnected } = useCreneauxWebSocket(salleId, handleCreneauxUpdated);
  const pollInterval = wsConnected ? CRENEAUX_POLL_INTERVAL : CRENEAUX_POLL_FAST_INTERVAL;

  const slotDates = useMemo(() => {
    if (!watchDate || !watchHeureDebut || !watchDuree) return null;
    const [heures, minutes] = watchHeureDebut.split(":").map(Number);
    const dateDebut = setMinutes(setHours(watchDate, heures), minutes);
    const dateFin = addHours(dateDebut, parseInt(watchDuree));
    return { dateDebut, dateFin };
  }, [watchDate, watchHeureDebut, watchDuree]);

  const { held: slotHeld, holdError } = useSlotHold(
    salleId,
    slotReady && slotDates ? slotDates : null
  );

  // Set selected salle when salle_id changes
  useEffect(() => {
    if (!watchSalleId || salles.length === 0) return;
    if (prevSalleIdRef.current === watchSalleId) return;

    prevSalleIdRef.current = watchSalleId;
    const salle = salles.find((s) => s.id === parseInt(watchSalleId));
    setSelectedSalle(salle || null);
    if (watchHeureDebut) setValue("heure_debut", "");
    if (salle) {
      setValue("nb_personnes", salle.capacite_min.toString());
    }
  }, [watchSalleId, watchHeureDebut, salles, setValue]);

  // Calendrier : dates avec au moins un créneau libre sur 30 jours
  const { data: calendrierData, isLoading: isLoadingCalendrier } = useQuery({
    queryKey: ["creneaux-calendrier", salleId, calendrierDebutStr],
    queryFn: async () => {
      const result = await getSalleCreneaux(
        salleId!,
        calendrierDebutStr,
        calendrierFinStr,
        bookingSessionId
      );
      if (!result.success || !result.data) {
        throw new Error("Impossible de charger le calendrier.");
      }
      return result.data;
    },
    enabled: !!salleId,
    refetchInterval: pollInterval,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const unavailableDates = useMemo(() => {
    if (!calendrierData) return EMPTY_UNAVAILABLE_DATES;
    return getUnavailableDates(
      minDate,
      calendrierEndDate,
      calendrierData.creneaux_occupes,
      calendrierData.horaires_ouverture,
      DUREE_VALUES
    );
  }, [calendrierData, minDate, calendrierEndDate]);

  const isCalendarDateDisabled = useCallback(
    (date: Date) => {
      if (date < minDate) return true;
      return unavailableDates.has(format(date, "yyyy-MM-dd"));
    },
    [minDate, unavailableDates]
  );

  // Créneaux occupés — rafraîchissement temps réel (réservations, annulations, validations)
  const {
    data: creneauxData,
    isFetching: isFetchingCreneaux,
    dataUpdatedAt: creneauxUpdatedAt,
  } = useQuery({
    queryKey: ["creneaux", salleId, dateStr],
    queryFn: async () => {
      const result = await getSalleCreneaux(
        salleId!,
        dateStr!,
        dateStr!,
        bookingSessionId
      );
      if (!result.success || !result.data) {
        throw new Error("Impossible de charger les créneaux.");
      }
      return result.data;
    },
    enabled: !!(salleId && dateStr),
    refetchInterval: pollInterval,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const horaires = creneauxData?.horaires_ouverture ?? EMPTY_HORAIRES;
  const creneauxOccupes = creneauxData?.creneaux_occupes ?? EMPTY_CRENEAUX;

  const availableHours = useMemo(() => {
    if (!watchDate) return [];
    return buildHourSlots(horaires, watchDate);
  }, [watchDate, horaires]);

  const disabledHours = useMemo(() => {
    if (!watchDate || availableHours.length === 0) return [];
    return getDisabledHours(
      watchDate,
      creneauxOccupes,
      horaires,
      availableHours,
      DUREE_VALUES
    );
  }, [watchDate, creneauxOccupes, horaires, availableHours]);

  const disabledDurations = useMemo(() => {
    if (!watchDate || !watchHeureDebut) return DUREE_VALUES;
    return getDisabledDurations(
      watchDate,
      watchHeureDebut,
      DUREE_VALUES,
      creneauxOccupes,
      horaires
    );
  }, [watchDate, watchHeureDebut, creneauxOccupes, horaires]);

  const disabledHoursKey = disabledHours.join(",");
  const availableHoursKey = availableHours.join(",");
  const disabledDurationsKey = disabledDurations.join(",");

  useEffect(() => {
    if (!watchDate) {
      if (watchHeureDebut) setValue("heure_debut", "");
      return;
    }
    if (availableHours.length === 0) {
      if (watchHeureDebut) setValue("heure_debut", "");
      return;
    }
    if (watchHeureDebut && disabledHours.includes(watchHeureDebut)) {
      setValue("heure_debut", "");
      if (!slotLostNotified.current) {
        slotLostNotified.current = true;
        toast({
          variant: "destructive",
          title: "Créneau indisponible",
          description: "Cet horaire vient d'être réservé. Choisissez un autre créneau.",
        });
      }
    } else if (watchHeureDebut && !availableHours.includes(watchHeureDebut)) {
      setValue("heure_debut", "");
    } else {
      slotLostNotified.current = false;
    }
  }, [watchDate, watchHeureDebut, disabledHoursKey, availableHoursKey, setValue, toast]);

  useEffect(() => {
    if (!watchHeureDebut || !watchDuree) return;
    if (!disabledDurations.includes(watchDuree)) return;

    const firstAvailable = DUREE_VALUES.find((d) => !disabledDurations.includes(d));
    if (firstAvailable && firstAvailable !== watchDuree) {
      setValue("duree", firstAvailable);
    }
  }, [watchDuree, watchHeureDebut, disabledDurationsKey, disabledDurations, setValue]);

  useEffect(() => {
    if (!holdError || !watchHeureDebut) return;
    setValue("heure_debut", "");
    toast({
      variant: "destructive",
      title: "Créneau pris par un autre client",
      description: holdError,
    });
  }, [holdError, watchHeureDebut, setValue, toast]);

  // Vérification serveur du créneau sélectionné — polling temps réel
  const {
    data: dispoData,
    isFetching: isCheckingDispo,
    isLoading: isLoadingDispo,
  } = useQuery({
    queryKey: [
      "disponibilite",
      salleId,
      slotDates?.dateDebut.toISOString(),
      slotDates?.dateFin.toISOString(),
    ],
    queryFn: async () => {
      const result = await checkDisponibilite(
        salleId!,
        slotDates!.dateDebut.toISOString(),
        slotDates!.dateFin.toISOString(),
        bookingSessionId
      );
      if (!result.success || !result.data) {
        throw new Error("Vérification de disponibilité impossible.");
      }
      return result.data;
    },
    enabled: slotReady,
    refetchInterval: pollInterval,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const dispoResult = dispoData
    ? {
        disponible: dispoData.disponible,
        montant_total: dispoData.creneau.montant_total,
        duree_heures: dispoData.creneau.duree_heures,
      }
    : null;

  const wasAvailableRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (dispoResult === null) {
      wasAvailableRef.current = null;
      return;
    }
    if (
      wasAvailableRef.current === true &&
      dispoResult.disponible === false &&
      slotReady
    ) {
      toast({
        variant: "destructive",
        title: "Créneau plus disponible",
        description:
          "Quelqu'un vient de réserver ce créneau. Revenez à l'étape précédente pour en choisir un autre.",
      });
    }
    wasAvailableRef.current = dispoResult.disponible;
  }, [dispoResult, slotReady, toast]);

  // Create reservation mutation
  const createMutation = useMutation({
    mutationFn: createReservation,
    onSuccess: (data) => {
      if (data.success && data.data) {
        router.push(`/confirmation?ref=${data.data.reservation.reference}`);
      } else {
        if (data.error?.code === "CONFLICT") {
          queryClient.invalidateQueries({ queryKey: ["creneaux", salleId] });
          queryClient.invalidateQueries({ queryKey: ["disponibilite", salleId] });
        }
        toast({
          variant: "destructive",
          title: "Erreur",
          description: getPublicErrorMessage(
            data.error,
            "Impossible de finaliser la réservation. Réessayez."
          ),
        });
      }
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Une erreur est survenue lors de la réservation",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    if (!dispoResult?.disponible) {
      toast({
        variant: "destructive",
        title: "Créneau indisponible",
        description: "Ce créneau n'est plus disponible",
      });
      return;
    }

    const [heures, minutes] = data.heure_debut.split(":").map(Number);
    const dateDebut = setMinutes(setHours(data.date, heures), minutes);
    const dateFin = addHours(dateDebut, parseInt(data.duree));

    const fullPhone = parsePhoneNumber(
      `${data.countryCode}${data.telephone.replace(/[\s\-.()]/g, "").replace(/^0+/, "")}`
    );

    const payload: CreateReservationPayload = {
      salle_id: parseInt(data.salle_id),
      client: {
        prenoms: data.prenoms,
        nom: data.nom,
        email: data.email,
        telephone: fullPhone,
      },
      date_debut: dateDebut.toISOString(),
      date_fin: dateFin.toISOString(),
      nb_personnes: parseInt(data.nb_personnes),
      circonstance_id: data.circonstance_id
        ? parseInt(data.circonstance_id)
        : undefined,
      demande_particuliere: data.demande_particuliere,
      session_id: bookingSessionId,
      verification_token: verification?.verification_token,
    };

    createMutation.mutate(payload);
  };

  const canProceed = () => {
    if (step === 1) {
      return (
        selectedSalle &&
        dispoResult?.disponible &&
        slotHeld &&
        !holdError &&
        watchNbPersonnes
      );
    }
    return true;
  };

  const steps = [
    { number: 1, label: "Salle & Créneau" },
    { number: 2, label: "Vos infos & Confirmation" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Header />

      <main className="flex-1 container py-8">
        <div className="max-w-4xl mx-auto">
          {!verification ? (
            <div className="space-y-6">
              <Card className="border-green-200 bg-green-50/40">
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-green-900">
                        Préférez WhatsApp ?
                      </p>
                      <p className="mt-1 text-sm text-green-900/80">
                        Scannez le QR code, puis envoyez{" "}
                        <strong>RESERVER</strong>, <strong>MENU</strong> ou{" "}
                        <em>Je souhaite faire une réservation</em> pour démarrer
                        avec notre assistant.
                      </p>
                    </div>
                  </div>
                  <Button asChild className="shrink-0 bg-green-600 hover:bg-green-700">
                    <Link href="/reservation/whatsapp">Réserver via WhatsApp</Link>
                  </Button>
                </CardContent>
              </Card>
              <PhoneVerification onVerified={setVerification} />
            </div>
          ) : (
          <>
          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center">
              {steps.map((s, index) => (
                <div key={s.number} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "h-12 w-12 rounded-full flex items-center justify-center font-semibold transition-all duration-300",
                        step >= s.number
                          ? "bg-primary text-white shadow-lg"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {step > s.number ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        s.number
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-xs mt-1 font-medium hidden sm:block",
                        step >= s.number
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    >
                      {s.label}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        "w-12 sm:w-20 h-1 mx-2 rounded transition-colors duration-300",
                        step > s.number ? "bg-primary" : "bg-muted"
                      )}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Step 1: Salle & Créneau */}
            {step === 1 && (
              <div className="space-y-8">
                {/* Salle Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      Choisissez votre salle
                    </CardTitle>
                    <CardDescription>
                      Sélectionnez la salle qui correspond à vos besoins
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoadingSalles ? (
                      <div className="grid gap-4 md:grid-cols-3">
                        {[1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className="h-64 bg-muted rounded-xl animate-pulse"
                          />
                        ))}
                      </div>
                    ) : (
                      <SalleSelector
                        salles={salles}
                        value={watchSalleId}
                        onChange={(value) => setValue("salle_id", value)}
                      />
                    )}
                    {errors.salle_id && (
                      <p className="text-sm text-destructive mt-2">
                        {errors.salle_id.message}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {selectedSalle && (
                  <>
                    {/* Nombre de personnes */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-primary" />
                          Nombre de personnes
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <PersonSelector
                          value={parseInt(watchNbPersonnes) || selectedSalle.capacite_min}
                          onChange={(value) =>
                            setValue("nb_personnes", value.toString())
                          }
                          min={selectedSalle.capacite_min}
                          max={selectedSalle.capacite_max}
                        />
                        {errors.nb_personnes && (
                          <p className="text-sm text-destructive mt-2">
                            {errors.nb_personnes.message}
                          </p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Date & Time */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Clock className="h-5 w-5 text-primary" />
                          Date et horaire
                        </CardTitle>
                        <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>Réservation minimum 24h à l&apos;avance</span>
                          {salleId && (
                            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                              <span
                                className={cn(
                                  "h-2 w-2 rounded-full",
                                  wsConnected
                                    ? "bg-green-500"
                                    : isFetchingCreneaux
                                      ? "bg-amber-500 animate-pulse"
                                      : "bg-amber-500"
                                )}
                              />
                              <Radio className="h-3 w-3" />
                              {wsConnected ? "WebSocket sécurisé actif" : "Synchronisation en cours…"}
                              {creneauxUpdatedAt > 0 && (
                                <span className="opacity-70">
                                  · {format(new Date(creneauxUpdatedAt), "HH:mm:ss")}
                                </span>
                              )}
                            </span>
                          )}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Date */}
                        <div className="space-y-3">
                          <Label className="text-base font-medium">Date</Label>
                          {isLoadingCalendrier && (
                            <p className="text-xs text-muted-foreground flex items-center gap-2">
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Analyse des dates avec horaires disponibles…
                            </p>
                          )}
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full h-14 justify-start text-left font-normal text-base",
                                  !watchDate && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-3 h-5 w-5" />
                                {watchDate ? (
                                  format(watchDate, "EEEE d MMMM yyyy", {
                                    locale: fr,
                                  })
                                ) : (
                                  <span>Choisir une date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                            >
                              <Calendar
                                mode="single"
                                selected={watchDate}
                                onSelect={(date) =>
                                  date && setValue("date", date)
                                }
                                disabled={isCalendarDateDisabled}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          {errors.date && (
                            <p className="text-sm text-destructive">
                              {errors.date.message}
                            </p>
                          )}
                        </div>

                        {/* Heure */}
                        <div className="space-y-3">
                          <Label className="text-base font-medium">
                            Heure de début
                          </Label>
                          {!watchDate ? (
                            <p className="text-sm text-muted-foreground p-4 bg-muted/50 rounded-lg">
                              Sélectionnez une date pour voir les horaires disponibles.
                            </p>
                          ) : availableHours.length === 0 ? (
                            <p className="text-sm text-destructive p-4 bg-red-50 border border-red-200 rounded-lg">
                              La salle est fermée ce jour-là. Choisissez une autre date.
                            </p>
                          ) : (
                            <TimeSelector
                              options={availableHours}
                              value={watchHeureDebut}
                              onChange={(value) => setValue("heure_debut", value)}
                              disabled={disabledHours}
                            />
                          )}
                          {errors.heure_debut && (
                            <p className="text-sm text-destructive">
                              {errors.heure_debut.message}
                            </p>
                          )}
                        </div>

                        {/* Durée */}
                        <div className="space-y-3">
                          <Label className="text-base font-medium">Durée</Label>
                          <DurationSelector
                            options={DUREES}
                            value={watchDuree}
                            onChange={(value) => setValue("duree", value)}
                            tarifHoraire={selectedSalle.tarif_horaire}
                            disabled={watchHeureDebut ? disabledDurations : DUREE_VALUES}
                          />
                          {errors.duree && (
                            <p className="text-sm text-destructive">
                              {errors.duree.message}
                            </p>
                          )}
                        </div>

                        {/* Disponibilité */}
                        {slotReady && (isLoadingDispo || isCheckingDispo) && !dispoResult && (
                          <div className="flex items-center gap-2 text-muted-foreground p-4 bg-muted/50 rounded-lg">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Vérification de la disponibilité...</span>
                          </div>
                        )}

                        {dispoResult && slotReady && (
                          <div
                            className={cn(
                              "p-5 rounded-xl flex items-start gap-4",
                              dispoResult.disponible
                                ? "bg-green-50 border-2 border-green-200"
                                : "bg-red-50 border-2 border-red-200"
                            )}
                          >
                            <div
                              className={cn(
                                "h-10 w-10 rounded-full flex items-center justify-center",
                                dispoResult.disponible
                                  ? "bg-green-500"
                                  : "bg-red-500"
                              )}
                            >
                              <CheckCircle2 className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              {dispoResult.disponible ? (
                                <>
                                  <p className="font-semibold text-green-800 text-lg">
                                    Créneau disponible !
                                  </p>
                                  <p className="text-green-700">
                                    {formatDuration(dispoResult.duree_heures)} •{" "}
                                    <span className="font-bold text-lg">
                                      {formatPrice(dispoResult.montant_total)}
                                    </span>
                                  </p>
                                  {slotHeld ? (
                                    <p className="text-xs text-green-700 mt-1">
                                      Verrouillé pour vous : les autres clients ne peuvent pas
                                      réserver ce créneau pendant 5 min.
                                    </p>
                                  ) : (
                                    <p className="text-xs text-green-700 mt-1 flex items-center gap-1">
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                      Verrouillage anti-concurrence…
                                    </p>
                                  )}
                                </>
                              ) : (
                                <>
                                  <p className="font-semibold text-red-800">
                                    Ce créneau n&apos;est pas disponible
                                  </p>
                                  <p className="text-sm text-red-700 mt-1">
                                    Les horaires se mettent à jour automatiquement.
                                  </p>
                                </>
                              )}
                            </div>
                            {isCheckingDispo && (
                              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground flex-shrink-0" />
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            )}

            {/* Step 2: Informations personnelles & Confirmation */}
            {step === 2 && (
              <div className="space-y-6">
                {/* Informations personnelles */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      Vos informations
                    </CardTitle>
                    <CardDescription>
                      Renseignez vos coordonnées pour la réservation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="prenoms" className="text-base">
                          Prénoms *
                        </Label>
                        <Input
                          id="prenoms"
                          placeholder="Vos prénoms"
                          className="h-12"
                          {...register("prenoms")}
                        />
                        {errors.prenoms && (
                          <p className="text-sm text-destructive">
                            {errors.prenoms.message}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="nom" className="text-base">
                          Nom
                        </Label>
                        <Input
                          id="nom"
                          placeholder="Votre nom (optionnel)"
                          className="h-12"
                          {...register("nom")}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-base">
                        Email *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="votre@email.com"
                        className="h-12"
                        {...register("email")}
                      />
                      {errors.email && (
                        <p className="text-sm text-destructive">
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="telephone" className="text-base">
                        Téléphone *
                      </Label>
                      <IntlPhoneInput
                        id="telephone"
                        value={verifiedPhone}
                        invalid={!!errors.telephone}
                        onChange={(phone) => {
                          setValue("countryCode", phone.dialCode ? `+${phone.dialCode}` : "+228", {
                            shouldValidate: true,
                          });
                          setValue(
                            "telephone",
                            phone.nationalNumber.replace(/[\s\-.()]/g, ""),
                            { shouldValidate: true }
                          );
                        }}
                      />
                      <input type="hidden" {...register("countryCode")} />
                      <input type="hidden" {...register("telephone")} />
                      {errors.telephone && (
                        <p className="text-sm text-destructive">
                          {errors.telephone.message}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Circonstance */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      Quelle est l&apos;occasion ?
                    </CardTitle>
                    <CardDescription>
                      Optionnel - Aidez-nous à préparer votre soirée
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CirconstanceSelector
                      circonstances={circonstances}
                      value={watchCirconstanceId}
                      onChange={(value) => setValue("circonstance_id", value)}
                    />
                  </CardContent>
                </Card>

                {/* Demande particulière */}
                <Card>
                  <CardHeader>
                    <CardTitle>Demande particulière</CardTitle>
                    <CardDescription>
                      Optionnel - Décoration, restauration, etc.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      id="demande_particuliere"
                      placeholder="Des souhaits particuliers pour votre soirée ?"
                      className="min-h-[100px]"
                      {...register("demande_particuliere")}
                    />
                  </CardContent>
                </Card>

                {/* Récapitulatif complet */}
                <Card className="border-2 border-primary/20 overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-secondary p-6 text-white">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                      <CheckCircle2 className="h-7 w-7" />
                      Récapitulatif de votre réservation
                    </h2>
                    <p className="text-white/80 mt-1">
                      Vérifiez les informations avant de confirmer
                    </p>
                  </div>

                  <CardContent className="p-0">
                    {/* Salle Section */}
                    <div className="p-6 border-b">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                        Salle réservée
                      </h3>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex gap-4 flex-1">
                          {salleImageSrc(selectedSalle?.image_principale, selectedSalle?.image_mimetype) ? (
                            <img
                              src={salleImageSrc(selectedSalle?.image_principale, selectedSalle?.image_mimetype)!}
                              alt={selectedSalle?.name ?? "Salle"}
                              className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shadow-md flex-shrink-0"
                            />
                          ) : (
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                              <Mic className="h-8 w-8 sm:h-10 sm:w-10 text-primary/40" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg sm:text-xl font-bold text-foreground">
                              {selectedSalle?.name}
                            </h4>
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <Users className="h-4 w-4 flex-shrink-0" />
                              <span>{selectedSalle?.capacite_min} - {selectedSalle?.capacite_max} pers.</span>
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {selectedSalle?.equipements.slice(0, 3).map((equip, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary"
                                >
                                  {equip.type}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 pt-2 sm:pt-0 border-t sm:border-t-0 sm:border-l sm:pl-4">
                          <p className="text-sm text-muted-foreground">Tarif horaire</p>
                          <p className="text-lg font-bold text-primary">
                            {selectedSalle && formatPrice(selectedSalle.tarif_horaire)}/h
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Date & Time Section */}
                    <div className="p-6 border-b bg-muted/30">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                        Date et horaire
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                        <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
                          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <CalendarIcon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground uppercase">Date</p>
                            <p className="font-semibold text-foreground text-sm sm:text-base truncate">
                              {watchDate &&
                                format(watchDate, "EEE d MMM yyyy", {
                                  locale: fr,
                                })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
                          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase">Horaire</p>
                            <p className="font-semibold text-foreground text-sm sm:text-base">
                              {watchHeureDebut} ({watchDuree}h)
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
                          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Users className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase">Personnes</p>
                            <p className="font-semibold text-foreground text-sm sm:text-base">
                              {watchNbPersonnes} personne{parseInt(watchNbPersonnes) > 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Client Info Section */}
                    <div className="p-6 border-b">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                        Vos coordonnées
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                          <div className="h-9 w-9 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4 text-secondary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground uppercase">Nom complet</p>
                            <p className="font-semibold text-foreground text-sm truncate">
                              {watchPrenoms} {watchNom}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                          <div className="h-9 w-9 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                            <Mail className="h-4 w-4 text-secondary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground uppercase">Email</p>
                            <p className="font-semibold text-foreground text-sm truncate">{watchEmail}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                          <div className="h-9 w-9 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                            <Phone className="h-4 w-4 text-secondary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground uppercase">Téléphone</p>
                            <p className="font-semibold text-foreground text-sm">
                              {formatPhoneDisplay(
                                `${watchCountryCode}${watchTelephone.replace(/^0+/, "")}`
                              )}
                            </p>
                          </div>
                        </div>
                        {circonstances.find(c => c.id.toString() === watchCirconstanceId) && (
                          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <div className="h-9 w-9 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                              <Sparkles className="h-4 w-4 text-secondary" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground uppercase">Occasion</p>
                              <p className="font-semibold text-foreground text-sm">
                                {circonstances.find(c => c.id.toString() === watchCirconstanceId)?.name}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {watchDemandeParticuliere && (
                        <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                          <p className="text-xs text-muted-foreground uppercase mb-1">
                            Demande particulière
                          </p>
                          <p className="text-foreground text-sm">{watchDemandeParticuliere}</p>
                        </div>
                      )}
                    </div>

                    {/* Pricing Section */}
                    <div className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-1">
                        <CreditCard className="h-4 w-4" />
                        Détail du prix
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center text-muted-foreground">
                          <span className="truncate mr-2">Tarif horaire</span>
                          <span className="font-medium flex-shrink-0">{selectedSalle && formatPrice(selectedSalle.tarif_horaire)}/h</span>
                        </div>
                        <div className="flex justify-between items-center text-muted-foreground">
                          <span>Durée</span>
                          <span className="font-medium">{watchDuree} heure{parseInt(watchDuree) > 1 ? "s" : ""}</span>
                        </div>
                        <div className="flex justify-between items-center text-muted-foreground">
                          <span>Calcul</span>
                          <span className="font-medium">
                            {selectedSalle && formatPrice(selectedSalle.tarif_horaire)} x {watchDuree}h
                          </span>
                        </div>
                      </div>
                      <div className="border-t-2 border-primary/20 pt-4 mt-4">
                        <div className="flex justify-between items-center flex-wrap gap-2">
                          <span className="text-lg sm:text-xl font-bold text-foreground">
                            Total à payer
                          </span>
                          <span className="text-2xl sm:text-3xl font-bold text-primary">
                            {dispoResult && formatPrice(dispoResult.montant_total)}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                          Paiement sur place le jour de la réservation
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setStep(step - 1)}
                >
                  <ChevronLeft className="h-5 w-5 mr-2" />
                  Précédent
                </Button>
              ) : (
                <div />
              )}

              {step < 2 ? (
                <Button
                  type="button"
                  size="lg"
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="min-w-[150px]"
                >
                  Suivant
                  <ChevronRight className="h-5 w-5 ml-2" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="lg"
                  disabled={
                    createMutation.isPending ||
                    !dispoResult?.disponible ||
                    !slotHeld ||
                    !!holdError
                  }
                  className="min-w-[200px]"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Réservation...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5 mr-2" />
                      Confirmer la réservation
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
          </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
