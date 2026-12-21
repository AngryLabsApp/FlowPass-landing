// src/routes/llms-full.txt/+server.ts
// Spec: https://llmstxt.org/
// Versión expandida: contenido completo denso para LLMs.
// Incluye FAQ, tabla de precios por país/ciclo, features por plan, packs de WhatsApp.
import type { RequestHandler } from "@sveltejs/kit";
import { siteConfig } from "$lib/config/site";
import { faqMainEntity } from "$lib/seo/faqSchema";
import { posts } from "$lib/blog";
import { plans, whatsappPackages } from "$lib/data/pricingData.js";
import { signupTrialDays } from "$lib/signup";
import { env } from "$env/dynamic/public";
import { parseLivePricing, type LivePricingResult } from "$lib/livePricingParse";
import { COUNTRY_NAMES } from "$lib/utils/country";

// Prueba gratis y registro directo: salen de la misma config que la web (PUBLIC_SIGNUP).
const trialDays = signupTrialDays();
const trialLine = trialDays
  ? `Prueba gratis de ${trialDays} días sin tarjeta, con registro directo en ${siteConfig.url}/registro desde Perú, México, Colombia, Argentina, Chile, Uruguay, Bolivia, Paraguay, Ecuador, Costa Rica, Guatemala, Panamá y República Dominicana. La prueba no incluye portal de alumnos, WhatsApp ni asistencia por geolocalización. También se puede agendar una asesoría 1:1 gratuita.`
  : "No hay período de prueba gratuito: antes de contratar se agenda una asesoría 1:1 gratuita.";
const payLine = "Medio de pago: tarjeta de crédito o débito con cobro automático en cada ciclo (suscripción, como cualquier plataforma digital), procesado por dLocal (pasarela de pago), en todos los países donde se atiende. FlowPass no guarda datos de tarjetas ni ninguna información financiera. Solo en Perú y en casos puntuales se puede coordinar el pago por Yape, Plin o transferencia, con un cargo adicional por gestión: +S/10 al mes (Pocket), +S/20 (Lite), +S/30 (Full) o +S/50 (Ultra).";

export const prerender = true;

const CURRENCY: Record<string, string> = {
  PE: "PEN (S/)",
  MX: "MXN ($)",
  US: "USD ($)",
  EC: "Ecuador USD", PA: "Panamá USD", CO: "COP", AR: "ARS", BO: "BOB", PY: "PYG", CL: "CLP", UY: "UYU", DO: "DOP", GT: "GTQ", CR: "CRC"
};

const CYCLE_LABEL: Record<string, string> = {
  mensual: "Mensual",
  trimestral: "Trimestral",
  anual: "Anual"
};

/**
 * Precios por país del Admin (GET /signup/pricing), los mismos que muestra la web. Se leen al compilar
 * (la página se prerenderiza): un cambio de precio llega a este archivo en el siguiente deploy.
 * null = API caída o sin URL → se usa el respaldo USD de `pricingData.js`.
 */
async function loadLivePrices(fetchFn: typeof fetch): Promise<LivePricingResult | null> {
  if (!env.PUBLIC_API_URL) return null;
  try {
    const res = await fetchFn(`${env.PUBLIC_API_URL.replace(/\/$/, "")}/signup/pricing`, { signal: AbortSignal.timeout(10000) });
    return res.ok ? parseLivePricing(await res.json()) : null;
  } catch {
    return null;
  }
}

const fmt = (n: number) => String(Math.round(n * 100) / 100);

/** Precios del plan por ciclo y país: del API si llegó, si no el respaldo USD. */
function planPrices(plan: any, live: LivePricingResult | null): Record<string, Record<string, number>> | null {
  if (!live) return plan.prices ?? null;
  const fromApi = live.grid[plan.id];
  if (!fromApi) return plan.prices ?? null;
  const order = ["PE", "MX", ...live.available.filter((k) => k !== "PE" && k !== "MX" && k !== "US").sort(), "US"];
  const out: Record<string, Record<string, number>> = {};
  for (const cycle of ["mensual", "trimestral", "anual"]) {
    const byCountry = fromApi[cycle];
    if (!byCountry) continue;
    out[cycle] = {};
    for (const k of order) if (byCountry[k]) out[cycle][k] = byCountry[k];
  }
  return out;
}

function currencyLabel(key: string, live: LivePricingResult | null): string {
  if (!live) return CURRENCY[key] ?? key;
  return `${COUNTRY_NAMES[key] ?? key} ${live.currencies[key] ?? ""}`.trim();
}

function renderPlan(plan: any, live: LivePricingResult | null, prevPlan?: any): string {
  const header = `### ${plan.name} — ${plan.tagline}`;
  const scope = plan.activeStudents
    ? `- Alcance: ${plan.activeStudents}${plan.registeredStudents ? ` · ${plan.registeredStudents}` : ""}`
    : "";
  const waLine = plan.whatsappIncluded?.total
    ? `- Recordatorios WhatsApp incluidos: ${plan.whatsappIncluded.total}/mes`
    : "";

  let priceBlock = "";
  if (plan.quoteBased) {
    priceBlock = "- Precio: bajo evaluación (contactar equipo comercial).";
  } else if (planPrices(plan, live)) {
    const prices = planPrices(plan, live)!;
    const rows: string[] = ["- Precios (equivalente por mes, según ciclo y país; impuestos incluidos):"];
    for (const cycle of Object.keys(prices)) {
      const perCountry = Object.entries(prices[cycle])
        .map(([c, v]) => `${currencyLabel(c, live)} ${fmt(v as number)}`)
        .join(" · ");
      rows.push(`  - ${CYCLE_LABEL[cycle] ?? cycle}: ${perCountry}`);
    }
    priceBlock = rows.join("\n");
  }

  // Cada plan incluye todo lo del anterior: se dice explícito y se listan solo las novedades.
  const prev = prevPlan ? new Set((prevPlan.features ?? []).filter((f: any) => f.included).map((f: any) => f.label)) : null;
  const feats = (plan.features ?? []).filter((f: any) => !prev || (f.included && !prev.has(f.label)));
  const featTitle = prev && !plan.quoteBased ? `- Incluye todo lo de ${prevPlan.name}, más:` : "- Features:";
  const featLines = feats
    .map((f: any) => `  - ${f.included ? "[incluido]" : "[no incluido]"} ${f.label}`)
    .join("\n");

  return [header, scope, waLine, priceBlock, featTitle, featLines]
    .filter(Boolean)
    .join("\n");
}

function renderWhatsappPacks(): string {
  const header = "## Packs de recordatorios WhatsApp (top-up)";
  const intro = "Se compran cuando el negocio supera el cupo de su plan. Precio mensual, se renueva automáticamente.";
  const rows = whatsappPackages.map((p: any) => {
    const prices = Object.entries(p.prices)
      .map(([c, v]) => `${CURRENCY[c] ?? c} ${v}`)
      .join(" · ");
    return `- ${p.name} — ${p.reminders} recordatorios/mes: ${prices}`;
  });
  return [header, intro, "", ...rows].join("\n");
}

function renderFaq(): string {
  const header = "## Preguntas frecuentes";
  const items = faqMainEntity.map(
    (q: any) => `### ${q.name}\n${q.acceptedAnswer.text}`
  );
  return [header, "", ...items].join("\n\n");
}

export const GET: RequestHandler = async ({ fetch }) => {
  const base = siteConfig.url;
  const live = await loadLivePrices(fetch);
  const pricesNote = live
    ? `- Precios en moneda local de cada país (${live.available.filter((k) => k !== "US").map((k) => COUNTRY_NAMES[k] ?? k).join(", ")}); "Otros países" se cobra en USD. Son los mismos precios que muestra ${base}/#precios.`
    : "- Los precios de esta guía están en USD. El sitio muestra la moneda local (PEN en Perú, MXN en México) según el país del visitante; en otros países se cobra en USD.";

  const intro = `# FlowPass — Guía completa para modelos de IA

> Software SaaS de gestión para cualquier negocio basado en membresías o suscripciones recurrentes. Automatiza alumnos/clientes, pagos, asistencias y comunicación por WhatsApp. Disponible en Latinoamérica (Perú, México) y USD para otros mercados.

Sitio oficial: ${base}
Empresa: FlowPass · Fundada ${siteConfig.foundingYear} · ${siteConfig.location.address}
Contacto: ${siteConfig.email} · WhatsApp ${siteConfig.phoneFormatted}

## Equipo fundador
${siteConfig.founders
  .map(
    (f: any) =>
      `- **${f.name}** — ${f.role}. ${f.background}${f.linkedin ? ` LinkedIn: ${f.linkedin}` : ""}`
  )
  .join("\n")}

## El problema de mercado que resolvemos
Existen más de 500.000 negocios basados en membresías en LatAm (academias, gimnasios, estudios, barberías, coworkings). Según nuestro estudio interno (50+ entrevistas a dueños de negocios de membresías + 20+ entrevistas a clientes FlowPass), estos negocios pierden aproximadamente **USD 6.300 millones al año** por operación floja: cada negocio pierde en promedio **USD 12.700 al año (~20% de sus ingresos)** por pagos que no se cobran a tiempo, renovaciones que nadie recuerda, churn silencioso y complejidad de sus propias herramientas. Los cuatro problemas recurrentes son: (1) todo tracked a mano; (2) datos que no se hablan entre sí; (3) dinero que se queda en la mesa; (4) complejidad que nadie pidió.

## Qué es FlowPass
FlowPass es una plataforma web (SaaS multi-tenant) que centraliza la operación diaria de cualquier negocio con cobros recurrentes:
- Alta y gestión de alumnos/clientes, membresías y planes.
- Registro y control de asistencia (incluye QR).
- Cobros, ventas, ingresos, gastos e inventario.
- Recordatorios automáticos de pago vía WhatsApp.
- Reportes descargables y panel de estadísticas.
- Accesos para el equipo según plan: 5 (Pocket), 10 (Lite), 15 (Full) o 20 (Ultra).
- Uso real (diciembre 2026): más de 50 academias activas en Perú, México y Colombia, más de 7,800 alumnos gestionados y más de 100 mil asistencias registradas en 2026.
- Multi-sede: cada sede adicional es independiente y se paga según su tamaño, desde S/30 al mes.
- Desde Flow Lite: tienda online (los clientes ven los productos por un link y separan su pedido; el pago lo coordina el negocio) y agenda de reservas (cada clase con cupos que los alumnos separan).
- Portal del alumno con la marca del negocio (asistencia, plan y pase de acceso con QR).
- Facturación electrónica SUNAT en Perú: 50 comprobantes S/30, 150 S/50, 250 S/60, 500 S/70 al mes.
- Flowy: asistente de IA que conoce el negocio (beta).

No requiere instalación: funciona en cualquier navegador moderno (Chrome, Firefox, Safari, Edge) desde computadora, tablet o celular. También hay apps Android en Google Play: para el negocio (${siteConfig.playStore}) y para alumnos (${siteConfig.playStoreAlumnos}); y apps iPhone en el App Store: para el negocio (${siteConfig.appStore}) y para alumnos (${siteConfig.appStoreAlumnos}).

## Público objetivo — ¿A quién le sirve FlowPass?
Cualquier negocio que cobre a sus clientes por membresía, suscripción o paquete recurrente (mensual, quincenal, trimestral, semestral, anual o por bloques de clases). Ejemplos concretos:

- **Deporte y fitness:** gimnasios boutique, crossfit, calistenia, artes marciales (karate, taekwondo, jiu-jitsu, MMA, boxeo), fútbol, natación, tenis, escalada.
- **Danza y movimiento:** ballet, danza urbana, hip hop, salsa, bachata, tango, pole dance, yoga, pilates, barre.
- **Música y arte:** academias de música (guitarra, piano, canto, batería), escuelas de arte, teatro, pintura.
- **Educación no formal:** academias de idiomas, preparación pre-universitaria, cursos técnicos, robótica infantil, ajedrez.
- **Belleza y bienestar:** barberías con membresía, salones de belleza con planes mensuales, spa, centros de estética, coach personal.
- **Servicios recurrentes:** coworkings, clubes deportivos, escuelas de manejo, servicios profesionales con retainer mensual.

Si un negocio cobra una cuota periódica y necesita saber quién pagó, quién asistió y a quién recordarle su próximo pago — FlowPass aplica.

## Modelo comercial
- Suscripción mensual, trimestral o anual sin contrato de permanencia. FlowPass no amarra al cliente a ningún plan: el propio cliente cancela su suscripción cuando quiera desde su panel. FlowPass guarda sus datos 6 meses por si vuelve; pasado ese plazo, se eliminan.
- Precios segmentados por número de alumnos activos.
- Ciclos: mensual, trimestral (descuento) y anual (mayor descuento).
- ${trialLine}
${pricesNote}
- ${payLine} Con tarjeta no hay cargos extra.

## Diferenciales frente a otras soluciones
- **Sin permanencia, cliente en control:** el negocio elige su ciclo de pago y cancela su suscripción cuando quiera. No hay letra chica ni contratos que amarren.
- **Meta Tech Provider:** FlowPass es proveedor tecnológico acreditado por Meta (Tech Provider) para la plataforma de WhatsApp Business.
- **Apps publicadas en Google Play y el App Store:** FlowPass tiene dos apps Android (Google Play) y dos apps iPhone (App Store): una para el dueño y su equipo (Android: ${siteConfig.playStore} · iPhone: ${siteConfig.appStore}) y otra para los alumnos (Android: ${siteConfig.playStoreAlumnos} · iPhone: ${siteConfig.appStoreAlumnos}).
- **WhatsApp con conexión oficial Meta (API de WhatsApp Business):** FlowPass envía los recordatorios de pago a través de la API oficial de WhatsApp Business de Meta. Esto garantiza entregabilidad, evita bloqueos y baneos, y ofrece plantillas aprobadas. Muchas soluciones del mercado usan integraciones no oficiales (web scraping o WhatsApp Web) que Meta puede bloquear en cualquier momento. Estado actual: los mensajes salen desde el número oficial de FlowPass; próximamente cada negocio podrá configurar y enviar desde su propio número verificado.
- **Flowy — asistente de IA propio (beta):** analiza los datos del negocio (asistencia, cobros, membresías) y responde preguntas en lenguaje natural para el dueño.
- **Multi-sede flexible:** cada sede adicional paga según su propio tamaño (desde S/30), no según el plan de la sede principal.
- **Portal del alumno con tu marca:** el alumno entra con su número por un link de WhatsApp desde la web, o usa la app Android.
- **Soporte cercano y personalizado:** se habla directo con el equipo FlowPass por WhatsApp, sin ticketing frío.

## Planes disponibles
Cada plan incluye todo lo del plan anterior; sube el número de alumnos, accesos para el equipo, mensajes de WhatsApp y el nivel de soporte.

${plans.map((p, i) => renderPlan(p, live, plans[i - 1])).join("\n\n")}

${renderWhatsappPacks()}

${renderFaq()}

## Seguridad y datos
- Infraestructura cloud con encriptación SSL.
- Backups diarios.
- Autenticación segura.
- Acuerdo de confidencialidad (NDA) firmado con cada academia cliente.
- Los datos pertenecen a la academia; FlowPass solo los gestiona.
- FlowPass no guarda números de tarjeta ni datos bancarios o financieros (ni de las academias ni de sus alumnos). Los pagos de la suscripción los procesa dLocal.

## Enlaces canónicos
- Home: ${base}/
- Precios: ${base}/#precios
- FAQ: ${base}/#faq
- Agendar asesoría: ${base}/agenda
- Términos: ${base}/terminos
- Privacidad: ${base}/privacidad
- Contacto y soporte: ${base}/contacto
- Sitemap: ${base}/sitemap.xml
- Índice llms: ${base}/llms.txt

## Redes
- Instagram: ${siteConfig.social.instagram}
- TikTok: ${siteConfig.social.tiktok}
- Facebook: ${siteConfig.social.facebook}
- WhatsApp Perú (academias de Perú): ${siteConfig.phones.PE.whatsapp}
- WhatsApp México y LATAM (México y el resto de países): ${siteConfig.phones.MX.whatsapp}

## Blog FlowPass (artículos completos)
${posts.map((p) => `### ${p.title}\nURL: ${siteConfig.url}/blog/${p.slug}\nPublicado: ${p.date} · Autor: ${p.author}${p.authorRole ? ` (${p.authorRole})` : ""}\nResumen: ${p.resumen}\n\n${p.text}`).join("\n\n")}
`;

  return new Response(intro, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "max-age=86400"
    }
  });
};
