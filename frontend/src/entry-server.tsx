// Solo se usa al compilar: scripts/prerender.mjs renderiza la portada a HTML para que
// los rastreadores que no ejecutan JavaScript lean el contenido completo.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { LandingPage } from "./pages/LandingPage";
import { structuredData } from "./pages/landingContent";

export { structuredData };

export function render(): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location="/">
        <LandingPage />
      </StaticRouter>
    </StrictMode>,
  );
}
