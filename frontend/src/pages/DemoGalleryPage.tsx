import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Seo } from "../components/Seo";

const shots = [
  {
    file: "dashboard.jpg",
    title: "Panel de expedientes",
    text: "Resumen por estado y decisión, distribución de riesgo y búsqueda por razón social o RFC.",
  },
  {
    file: "nuevo-expediente.jpg",
    title: "Alta de expediente",
    text: "Registro inicial de la persona moral: RFC, razón social, domicilio, representante, socios y beneficiario controlador.",
  },
  {
    file: "expediente-revision.jpg",
    title: "Expediente que requiere revisión",
    text: "Score de 55: la constancia de situación fiscal no es del mes vigente y el domicilio del comprobante no coincide. La aprobación queda bloqueada.",
  },
  {
    file: "factores-riesgo.jpg",
    title: "Factores de riesgo explicables",
    text: "Cada punto del score se explica con su regla, su severidad y su código, para que el revisor sepa qué corregir.",
  },
  {
    file: "expediente-alto-riesgo.jpg",
    title: "Coincidencia crítica en listas SAT",
    text: "Un RFC en la lista definitiva del artículo 69-B lleva el score a 100 y bloquea la aprobación, con la evidencia de la consulta.",
  },
  {
    file: "importaciones-sat.jpg",
    title: "Importaciones de listas SAT",
    text: "Historial de importaciones desde fuentes públicas del SAT que alimentan la revisión de RFC.",
  },
];

export function DemoGalleryPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Seo
        title="Capturas de la demo · KYB Customs Platform"
        description="Capturas de la demo operativa de KYB Customs Platform con datos ficticios."
        path="/app"
        noIndex
      />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-3 font-bold text-slate-900">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-900 text-white">
              <ShieldCheck size={20} />
            </span>
            <span>KYB Customs Platform</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft size={16} /> Case study
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Capturas de la demo operativa</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
          La demo interactiva está en pausa porque su backend no está desplegado. Estas capturas muestran la aplicación
          real con expedientes y RFC <strong>ficticios</strong>; el score lo calcula el mismo motor de riesgo del
          proyecto.
        </p>
        <p className="mt-3 text-slate-600">
          Para probarla completa, ejecuta el backend y el frontend en local siguiendo el{" "}
          <a
            href="https://github.com/legongoraek/kyb-customs-platform#puesta-en-marcha-rápida"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-blue-700 hover:underline"
          >
            README del repositorio
          </a>
          .
        </p>

        <div className="mt-10 space-y-12">
          {shots.map((shot) => (
            <figure key={shot.file} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <img
                src={`/demo/${shot.file}`}
                alt={`${shot.title}: ${shot.text}`}
                loading="lazy"
                className="w-full border-b border-slate-200"
              />
              <figcaption className="p-5">
                <h2 className="text-lg font-bold">{shot.title}</h2>
                <p className="mt-1 text-slate-600">{shot.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </main>
    </div>
  );
}
