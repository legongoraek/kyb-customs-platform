/**
 * La demo operativa necesita el backend. Mientras esté suspendido, /app muestra
 * capturas con datos ficticios. Para reactivarla, define VITE_LIVE_DEMO=true.
 */
export const liveDemo = import.meta.env.VITE_LIVE_DEMO === "true";

export const demoLinkLabel = liveDemo ? "Abrir demo" : "Ver capturas de la demo";
