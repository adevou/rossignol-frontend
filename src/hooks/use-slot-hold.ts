"use client";

import { useEffect, useRef, useState } from "react";
import { holdSlot, releaseSlot } from "@/lib/api";
import { getBookingSessionId } from "@/lib/booking-session";

type SlotRange = {
  dateDebut: Date;
  dateFin: Date;
};

export function useSlotHold(salleId: number | null, slot: SlotRange | null) {
  const [held, setHeld] = useState(false);
  const [holdError, setHoldError] = useState<string | null>(null);
  const sessionIdRef = useRef(getBookingSessionId());
  const activeKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!salleId || !slot) {
      setHeld(false);
      setHoldError(null);
      activeKeyRef.current = null;
      return;
    }

    const slotKey = `${slot.dateDebut.toISOString()}|${slot.dateFin.toISOString()}`;
    if (activeKeyRef.current === slotKey) return;

    let cancelled = false;

    const acquire = async () => {
      if (activeKeyRef.current && activeKeyRef.current !== slotKey) {
        await releaseSlot(salleId, sessionIdRef.current);
      }

      const result = await holdSlot(
        salleId,
        sessionIdRef.current,
        slot.dateDebut.toISOString(),
        slot.dateFin.toISOString()
      );

      if (cancelled) return;

      if (result.success) {
        activeKeyRef.current = slotKey;
        setHeld(true);
        setHoldError(null);
      } else {
        activeKeyRef.current = null;
        setHeld(false);
        setHoldError("Ce créneau n'est plus disponible.");
      }
    };

    acquire();

    return () => {
      cancelled = true;
    };
  }, [salleId, slot?.dateDebut, slot?.dateFin]);

  useEffect(() => {
    return () => {
      if (salleId && activeKeyRef.current) {
        releaseSlot(salleId, sessionIdRef.current);
      }
    };
  }, [salleId]);

  return {
    sessionId: sessionIdRef.current,
    held,
    holdError,
  };
}