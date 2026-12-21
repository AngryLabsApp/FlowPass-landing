// src/lib/seo/schemas.ts
// Constructor del grafo JSON-LD (Schema.org) del sitio.
// Compone Organization + WebSite + SoftwareApplication + FAQPage + BreadcrumbList
// con referencias cruzadas vía `@id` para que motores de búsqueda y LLMs
// entiendan la relación entre la empresa, el producto y el sitio.

import { siteConfig } from "$lib/config/site";
import { homeSEO } from "$lib/config/seo";
import { faqMainEntity } from "$lib/seo/faqSchema";
import { plans } from "$lib/data/pricingData.js";

// ─── IDs canónicos (permiten referenciar entidades entre schemas) ─
const ORG_ID = `${siteConfig.url}/#organization`;
const SITE_ID = `${siteConfig.url}/#website`;
const SOFTWARE_ID = `${siteConfig.url}/#software`;

// ─── Organization (con fundadores como Person[]) ────────────────
function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    legalName: siteConfig.legal.name,
    taxID: siteConfig.legal.ruc,
    url: siteConfig.url,
    // Logo cuadrado (el mismo de la PWA). /logo.png no existe.
    logo: {
      "@type": "ImageObject",
      url: `${siteConfig.url}/web-app-manifest-512x512.png`,
      width: 512,
      height: 512
    },
    email: siteConfig.email,
    telephone: `+${siteConfig.phone}`,
    foundingDate: (siteConfig as any).foundingDateISO ?? String(siteConfig.foundingYear),
    address: {
      "@type": "PostalAddress",
      addressCountry: siteConfig.location.country,
      streetAddress: siteConfig.legal.streetAddress,
      addressLocality: siteConfig.legal.district,
      addressRegion: "Lima"
    },
    // Acreditación de Meta como proveedor tecnológico (WhatsApp Business Platform).
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      name: "Meta Tech Provider",
      credentialCategory: "Proveedor tecnológico de la plataforma WhatsApp Business",
      recognizedBy: { "@type": "Organization", name: "Meta", url: "https://www.meta.com" }
    },
    areaServed: [
      { "@type": "Country", name: "Perú" },
      { "@type": "Country", name: "México" },
      { "@type": "Country", name: "Colombia" },
      { "@type": "Country", name: "Chile" },
      { "@type": "Country", name: "Argentina" },
      { "@type": "Country", name: "Ecuador" },
      { "@type": "Country", name: "Bolivia" }
    ],
    // Perú atiende Perú; México atiende México y el resto de países.
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: `+${siteConfig.phones.PE.raw}`,
        contactType: "customer service",
        email: siteConfig.email,
        areaServed: "PE",
        availableLanguage: ["Spanish"]
      },
      {
        "@type": "ContactPoint",
        telephone: `+${siteConfig.phones.MX.raw}`,
        contactType: "customer service",
        email: siteConfig.email,
        areaServed: ["MX", "CO", "AR", "CL", "UY", "BO", "EC", "PY", "CR", "GT", "PA", "DO"],
        availableLanguage: ["Spanish"]
      }
    ],
    founder: siteConfig.founders.map((f) => ({
      "@type": "Person",
      name: f.name,
      jobTitle: f.role,
      nationality: f.country,
      description: f.background,
      worksFor: { "@id": ORG_ID },
      ...(f.photo ? { image: f.photo } : {}),
      ...(f.linkedin ? { sameAs: [f.linkedin] } : {})
    })),
    sameAs: [
      siteConfig.social.instagram,
      siteConfig.social.facebook,
      siteConfig.social.tiktok,
      siteConfig.social.google,
      siteConfig.playStore,
      siteConfig.playStoreAlumnos,
      siteConfig.appStore,
      siteConfig.appStoreAlumnos
    ]
  };
}

// ─── WebSite ────────────────────────────────────────────────────
function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: siteConfig.url,
    name: siteConfig.name,
    description: homeSEO.description,
    publisher: { "@id": ORG_ID },
    inLanguage: "es"
  };
}

// ─── Offers a partir de los planes reales (en USD; cada país ve su moneda local en el sitio) ─
function offersFromPlans() {
  const priceableOffers = plans
    .filter((p: any) => !p.quoteBased && p.prices)
    .map((p: any) => ({
      "@type": "Offer",
      name: p.name,
      description: p.tagline,
      category: p.activeStudents,
      price: String(p.prices.mensual.US),
      priceCurrency: "USD",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(p.prices.mensual.US),
        priceCurrency: "USD",
        billingIncrement: 1,
        unitCode: "MON",
        referenceQuantity: {
          "@type": "QuantitativeValue",
          value: 1,
          unitCode: "MON"
        }
      },
      availability: "https://schema.org/InStock",
      url: `${siteConfig.url}/#precios`,
      eligibleRegion: [
        { "@type": "Country", name: "Perú" },
        { "@type": "Country", name: "México" }
      ]
    }));

  const numeric = priceableOffers.map((o) => Number(o.price));
  return {
    aggregate: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: String(Math.min(...numeric)),
      highPrice: String(Math.max(...numeric)),
      offerCount: String(priceableOffers.length),
      offers: priceableOffers,
      availability: "https://schema.org/InStock",
      url: `${siteConfig.url}/#precios`
    }
  };
}

// ─── SoftwareApplication ────────────────────────────────────────
function softwareApplicationSchema(currentDate: string) {
  const { aggregate } = offersFromPlans();

  return {
    "@type": "SoftwareApplication",
    "@id": SOFTWARE_ID,
    name: siteConfig.name,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "MembershipManagementSoftware",
    operatingSystem: "Web, Android, iOS",
    description: homeSEO.description,
    url: siteConfig.url,
    logo: `${siteConfig.url}/web-app-manifest-512x512.png`,
    image: homeSEO.image,
    screenshot: `${siteConfig.url}/og-image.png`,
    softwareVersion: "1.0",
    // Apps publicadas en Google Play y el App Store (la web sigue sin requerir instalación).
    downloadUrl: [siteConfig.playStore, siteConfig.appStore],
    installUrl: siteConfig.url,
    featureList: [
      "Gestión de alumnos y clientes",
      "Control de asistencia con QR",
      "Cobros y facturación",
      "Recordatorios automáticos por WhatsApp (API oficial Meta)",
      "Multi-sede en un solo panel (sedes adicionales desde S/30)",
      "Ventas, ingresos, gastos e inventario",
      "Reportes y estadísticas descargables",
      "Accesos para el equipo según plan (5, 10, 15 o 20)",
      "Portal del alumno con la marca del negocio",
      "Facturación electrónica SUNAT (Perú)",
      "Flowy — asistente de IA propio (beta)"
    ].join(", "),
    permissions: "online",
    memoryRequirements: "Navegador web moderno",
    processorRequirements: "Navegador web moderno",
    softwareHelp: {
      "@type": "CreativeWork",
      url: `${siteConfig.url}/#faq`
    },
    isAccessibleForFree: false,
    offers: aggregate,
    // Sin aggregateRating/review: Google penaliza reseñas propias que no se ven
    // en la página. Agregar solo con reseñas reales y visibles (Google, Capterra).
    publisher: { "@id": ORG_ID },
    author: { "@id": ORG_ID },
    provider: { "@id": ORG_ID },
    datePublished: (siteConfig as any).commercialLaunchISO ?? "2025-11-01",
    dateModified: currentDate,
    inLanguage: "es"
  };
}

// ─── FAQPage ────────────────────────────────────────────────────
function faqPageSchema() {
  return {
    "@type": "FAQPage",
    "@id": `${siteConfig.url}/#faq`,
    mainEntity: faqMainEntity,
    inLanguage: "es",
    isPartOf: { "@id": SITE_ID }
  };
}

// ─── BreadcrumbList ─────────────────────────────────────────────
function breadcrumbSchema() {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: siteConfig.url
      }
    ]
  };
}

// ─── Grafo completo ─────────────────────────────────────────────
export function buildHomeGraph(currentDate: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationSchema(),
      websiteSchema(),
      softwareApplicationSchema(currentDate),
      faqPageSchema(),
      breadcrumbSchema()
    ]
  };
}

// ─── Grafo específico para /about ───────────────────────────────
export function buildAboutGraph(currentDate: string) {
  const aboutUrl = `${siteConfig.url}/about`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationSchema(),
      websiteSchema(),
      {
        "@type": "AboutPage",
        "@id": `${aboutUrl}#aboutpage`,
        url: aboutUrl,
        name: "Sobre FlowPass",
        description:
          "Historia, fundadores y misión de FlowPass — software SaaS para negocios de membresías en Perú, México y LATAM.",
        inLanguage: "es",
        isPartOf: { "@id": SITE_ID },
        about: { "@id": ORG_ID },
        mainEntity: { "@id": ORG_ID },
        dateModified: currentDate
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Sobre nosotros", item: aboutUrl }
        ]
      }
    ]
  };
}
