import { createHamsterApiClient } from "@hamsterapp/core-api-client";

/** Cliente de la API para el navegador. La URL sale de NEXT_PUBLIC_API_URL (ver .env.example). */
export const apiClient = createHamsterApiClient(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000");
