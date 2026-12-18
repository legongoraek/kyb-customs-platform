// Texto y datos estructurados de la portada, compartidos con el prerender (src/entry-server.tsx).
export const title = "KYB Customs Platform | Prueba técnica de KYB para comercio exterior";
export const description =
  "Case study técnico de Luis Enrique Góngora Ek: plataforma KYB demostrativa para expedientes, validaciones SAT relacionadas y scoring de riesgo explicable en comercio exterior mexicano.";

export const faqItems = [
  {
    question: "¿Es un producto listo para producción?",
    answer:
      "No. Es una prueba técnica y una implementación demostrativa creada para mostrar decisiones de arquitectura, validación, scoring de riesgo y trazabilidad.",
  },
  {
    question: "¿Qué problema demuestra resolver?",
    answer:
      "Modela un flujo KYB para evaluar personas morales mexicanas mediante expediente documental, señales relacionadas con SAT, clasificación de riesgo y evidencia auditable.",
  },
  {
    question: "¿Cómo se determina el riesgo?",
    answer:
      "La implementación usa un score determinístico y explicable que deriva en las clasificaciones safe, review_required o high_risk según las señales evaluadas.",
  },
  {
    question: "¿Es un servicio oficial del SAT?",
    answer:
      "No. El proyecto no representa, sustituye ni está afiliado oficialmente al SAT. Las revisiones implementadas usan información y referencias públicas relacionadas con el SAT.",
  },
];

export const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "KYB Customs Platform",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description,
    url: "https://kyb-customs-platform.vercel.app/",
    author: {
      "@type": "Person",
      name: "Luis Enrique Góngora Ek",
      url: "https://www.legongoraek.me/",
      sameAs: ["https://github.com/legongoraek"],
    },
    isAccessibleForFree: true,
  },
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Luis Enrique Góngora Ek",
    url: "https://www.legongoraek.me/",
    sameAs: ["https://github.com/legongoraek"],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  },
];
