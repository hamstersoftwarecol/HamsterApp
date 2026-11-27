"use client";

import { findNearestAirport, type Place } from "@hamsterapp/core-places";
import { MESSAGES } from "@hamsterapp/feature-flight-search";
import { useCallback, useEffect, useRef, useState } from "react";

type LocateStatus = { state: "idle" } | { state: "locating" } | { state: "error"; message: string };

const LOCATE_TIMEOUT_MS = 10_000;

/**
 * Aeropuerto más cercano con la ubicación del navegador (HU-003).
 * Solo se pide el permiso cuando la persona toca "Usar mi ubicación"; si ya lo había concedido, se aplica al abrir.
 */
export const useNearestAirport = (onFound: (place: Place) => void, enabled: boolean) => {
  const [status, setStatus] = useState<LocateStatus>({ state: "idle" });
  const onFoundRef = useRef(onFound);
  useEffect(() => {
    onFoundRef.current = onFound;
  });

  const locate = useCallback((silent = false) => {
    if (!("geolocation" in navigator)) {
      if (!silent) setStatus({ state: "error", message: MESSAGES.locationUnavailable });
      return;
    }
    if (!silent) setStatus({ state: "locating" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const airport = findNearestAirport(coords);
        if (airport) {
          onFoundRef.current({ ...airport, type: "airport" });
          setStatus({ state: "idle" });
        } else if (!silent) {
          setStatus({ state: "error", message: MESSAGES.noNearbyAirport });
        }
      },
      () => {
        if (!silent) setStatus({ state: "error", message: MESSAGES.locationUnavailable });
      },
      { timeout: LOCATE_TIMEOUT_MS, maximumAge: 60 * 60_000 },
    );
  }, []);

  useEffect(() => {
    if (!enabled || !navigator.permissions) return;
    let cancelled = false;
    navigator.permissions
      .query({ name: "geolocation" })
      .then((permission) => {
        if (!cancelled && permission.state === "granted") locate(true);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // Solo al abrir el formulario: no se vuelve a ubicar si la persona borra el origen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { status, locate: () => locate(false) };
};
