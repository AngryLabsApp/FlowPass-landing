<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { loadLivePricing, livePricing, LIVE_PRICING_STATUS, setPricingCountry } from '$lib/livePricing.svelte';
  import { detectCountryCode, countryFlagSrc } from '$lib/utils/country';
  import { reveal } from '$lib/actions/reveal';
  import { siteConfig } from '$lib/config/site';
  import { trackContact, trackAgendaClick, trackViewPricing } from '$lib/tracking/track';
  import { signupTierKey as tierKeyFor, signupTrialDays, signupOpenFor, loadSignupCountries } from '$lib/signup';

  const trialDays = signupTrialDays();
  import {
    plans as allPlans,
    billingCycles,
    whatsappPackages,
    sunatPackages,
    getPlanPrice,
    getBasePlanPrice,
    formatPriceParts
  } from '$lib/data/pricingData.js';

  const plans = allPlans.filter((p) => !p.quoteBased);
  const enterprise = allPlans.find((p) => p.quoteBased);
  const minOf = (p: (typeof plans)[number], i: number) => (i === 0 ? 0 : plans[i - 1].maxActiveStudents ?? 0);

  // País elegido (selector "Precios para…" o zona horaria; 'US' = otros países) y la clave de sus precios: su país si
  // tiene precio propio en el Admin, si no 'US' (USD). Los montos usan `country`; el registro usa el país elegido.
  const country = $derived(livePricing.priceKey);
  const chosenCountry = $derived(livePricing.country);
  // Mientras llega la respuesta no se muestra ningún monto (skeleton), nunca USD de paso.
  const loading = $derived(livePricing.status === LIVE_PRICING_STATUS.LOADING);
  // Solo los países que habilita el API crean su cuenta; el resto agenda una llamada. "Otros países" ('US') usa el país real del visitante.
  let detectedCode = $state('');
  let countriesReady = $state(false);
  const signupCode = $derived(chosenCountry === 'US' ? detectedCode : chosenCountry);
  const signupOpen = $derived(countriesReady && signupOpenFor(signupCode));
  const signupTierKey = (id: string) => (signupOpen ? tierKeyFor(id) : null);
  let cycle = $state('mensual');
  let students = $state(45);

  onMount(async () => {
    loadLivePricing();
    detectedCode = detectCountryCode();
    await loadSignupCountries();
    countriesReady = true;
  });

  // Vio los precios (remarketing): una vez, cuando la sección entra en pantalla
  let pricingEl: HTMLElement;

  // "Ver beneficios" de cada tarjeta: abre "Comparar planes" y baja hasta la tabla.
  let compareEl: HTMLDetailsElement;
  let compareOpen = $state(false);
  async function verBeneficios(id: string) {
    elegir(id);
    compareOpen = true;
    await tick();
    compareEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  onMount(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        trackViewPricing('home_pricing');
        io.disconnect();
      },
      { threshold: 0.3 }
    );
    io.observe(pricingEl);
    return () => io.disconnect();
  });

  // Cotizador
  let quotePlan = $state<string | null>(null);
  // Sedes adicionales ocultas en el cotizador hasta que se cobre por sede
  const showSites = false;
  let hasSites = $state(false);
  let sites = $state<string[]>(['pocket']);
  let sunat = $state(0);
  let waPack = $state(0);

  const fit = $derived(plans.find((p) => students <= (p.maxActiveStudents ?? 0)) ?? null);
  // Tocar un plan (tarjeta, "Ver beneficios" o su nombre en la tabla) mueve el deslizador a ese plan,
  // así el texto de arriba, la tarjeta y la columna dicen lo mismo. Si ya está en su rango, no se mueve.
  function elegir(id: string) {
    const i = plans.findIndex((p) => p.id === id);
    const min = minOf(plans[i], i);
    const max = plans[i].maxActiveStudents ?? 0;
    if (students > min && students <= max) return;
    students = Math.round((min + max) / 2 / 5) * 5; // mitad del rango: Pocket 25, Lite 75, Full 150, Ultra 300
  }
  const qPlan = $derived(plans.find((p) => p.id === (quotePlan ?? fit?.id ?? 'ultra'))!);
  // null = esa tarjeta no tiene precio en la moneda del país (sin plan vinculado o sin ese ciclo): se muestra "Consulta el precio", nunca un monto 0.
  const priceOf = (p: (typeof plans)[number]) => getPlanPrice(p, cycle, country);
  // Sin precio no hay registro directo: esa tarjeta va a la llamada.
  const tierFor = (p: (typeof plans)[number]) => (priceOf(p) === null ? null : signupTierKey(p.id));
  const money = (v: number) => {
    const x = formatPriceParts(v, country);
    return `${x.symbol}${x.number}`;
  };
  const code = $derived(formatPriceParts(0, country).code || (country === 'PE' ? 'PEN' : 'USD'));
  // Pack de WhatsApp: precio por país en pricingData.js; si falta el de un país, se muestra "consulta el precio".
  const packPrice = (w: (typeof whatsappPackages)[number]) => (w.prices as Record<string, number>)[country];
  // Fuera de Perú el monto lleva su moneda al lado: "$145" solo se leería como dólares.
  const packCode = $derived(loading || country === 'PE' ? '' : ` ${code}`);
  // Precio por mensaje extra (todos los packs cuestan lo mismo por mensaje). Hasta 3 decimales: en USD es 0.075.
  const perMessage = $derived.by(() => {
    const total = packPrice(whatsappPackages[0]);
    if (total === undefined) return null;
    const v = total / whatsappPackages[0].reminders;
    return `${formatPriceParts(0, country).symbol}${v.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 3 })}`;
  });
  const sizeLabel = (p: (typeof plans)[number], i: number) =>
    minOf(p, i) === 0 ? `Hasta ${p.maxActiveStudents}` : `${minOf(p, i) + 1} a ${p.maxActiveStudents}`;

  // Íconos de línea para las filas de "Funciones" en Comparar planes (SVG, no emojis: se ven igual en todo celular).
  const fIcons: Record<string, string> = {
    'Alumnos, asistencia y membresías': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    'Portal de alumnos (web y app)': '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    'Ventas, ingresos, gastos e inventario': '<path d="M3 7h15a3 3 0 0 1 3 3v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7V6a2 2 0 0 1 2-2h11v3"/><circle cx="16" cy="14" r="1.2"/>',
    'Estadísticas y reportes': '<path d="M3 3v18h18"/><path d="M8 16v-5M13 16V8M18 16v-3"/>',
    'Flowy, asistente de IA (beta)': '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    'Varias membresías por alumno': '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
    'Tienda online con pedidos': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    'Agenda de reservas por clase': '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    'Facturación SUNAT': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    'Sedes adicionales': '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/>'
  };
  const hasFeature = (p: (typeof plans)[number], label: string) => p.features.some((f) => f.included && f.label.startsWith(label));
  const months = $derived(cycle === 'trimestral' ? 3 : cycle === 'anual' ? 12 : 1);
  // Ahorro real de pagar el ciclo vs. mes a mes, calculado de los precios de cada plan (nunca un % fijo):
  // (precio mensual de lista × meses) − lo que se cobra en el ciclo. 0 = ese plan no tiene descuento en ese ciclo.
  const savingOf = (p: (typeof plans)[number]) => {
    if (months === 1) return { amount: 0, pct: 0, monthly: 0 };
    const monthly = getBasePlanPrice(p, 'mensual', country);
    const perMonth = priceOf(p);
    if (monthly === null || perMonth === null) return { amount: 0, pct: 0, monthly: 0 };
    const amount = Math.round((monthly - perMonth) * months * 100) / 100;
    return amount > 0 ? { amount, pct: Math.round((amount / (monthly * months)) * 100), monthly } : { amount: 0, pct: 0, monthly };
  };
  const maxSavingPct = $derived(Math.max(0, ...plans.map((p) => savingOf(p).pct)));

  const quote = $derived.by(() => {
    const lines: [string, string][] = [];
    let total = priceOf(qPlan) ?? 0;
    let pending = false;
    const qp = priceOf(qPlan);
    if (qp === null) pending = true;
    lines.push([`${qPlan.name}${cycle === 'mensual' ? '' : ` (${cycle})`}`, qp === null ? 'A consultar' : money(qp)]);
    if (hasSites) {
      sites.forEach((id, i) => {
        const sp = plans.find((p) => p.id === id)!;
        const label = `Sede ${i + 2} (hasta ${sp.maxActiveStudents} alumnos)`;
        if (country === 'PE' && sp.extraSiteFee?.PE) {
          total += sp.extraSiteFee.PE;
          lines.push([label, money(sp.extraSiteFee.PE)]);
        } else {
          pending = true;
          lines.push([label, 'A consultar']);
        }
      });
    }
    if (country === 'PE' && sunat) {
      const pk = sunatPackages.find((s) => s.vouchers === sunat)!;
      total += pk.prices.PE;
      lines.push([`SUNAT: ${sunat} comprobantes`, money(pk.prices.PE)]);
    }
    if (waPack) {
      const pk = whatsappPackages.find((w) => w.reminders === waPack)!;
      const v = packPrice(pk);
      if (v === undefined) pending = true;
      else total += v;
      lines.push([`WhatsApp: +${waPack} mensajes`, v === undefined ? 'A consultar' : money(v)]);
    }
    return { lines, total, pending };
  });

  const waNumber = $derived(country === 'PE' ? siteConfig.phones.PE : siteConfig.phones.MX);
  const waLink = (text: string) => `${waNumber.whatsapp}?text=${encodeURIComponent(text)}`;
  const quoteText = $derived(
    `¡Hola! Armé esta cotización en la web de FlowPass:\n${quote.lines.map(([a, b]) => `• ${a}: ${b}`).join('\n')}\nTotal al mes: ${money(quote.total)}${quote.pending ? ' + a consultar' : ''}`
  );
  const taxLine = $derived(country === 'PE' ? 'IGV incluido.' : country === 'MX' ? 'IVA incluido.' : 'Sin impuestos extra.');
</script>

{#snippet amount(v: number | null)}{#if loading}<span class="skel" aria-hidden="true"></span><span class="sr">Cargando precio</span>{:else if v === null}Consulta{:else}{money(v)}{/if}{/snippet}

<section id="precios" class="wrap" aria-labelledby="pr-title" bind:this={pricingEl}>
  <div use:reveal>
    <p class="eyebrow">Precios</p>
    <h2 id="pr-title" class="sec-title">Descubre el plan ideal para el tamaño de tu negocio.</h2>
  </div>

  <div class="finder" use:reveal>
    <label for="n-alumnos">¿Cuántos alumnos activos tienes hoy? <span class="def">(los que tienen un plan vigente)</span></label>
    <div class="finder-row">
      <!-- Llega a más que Ultra (400) para que se pueda ver cuándo toca Flow Enterprise -->
      <input id="n-alumnos" type="range" min="1" max="500" bind:value={students} />
      <output for="n-alumnos">
        {#if fit}
          Con <b>{students}</b> alumnos activos te corresponde <b>{fit.name}</b>: {#if priceOf(fit) === null && !loading}consulta el precio.{:else}{@render amount(priceOf(fit))} al mes.{/if}
        {:else}
          Con <b>{students}</b> alumnos activos te conviene <b>Flow Enterprise</b>, a medida.
        {/if}
      </output>
    </div>
  </div>

  <div class="controls">
    <div class="seg" role="group" aria-label="Ciclo de pago">
      {#each billingCycles as b (b.id)}
        <button type="button" aria-pressed={cycle === b.id} onclick={() => (cycle = b.id)}>
          {b.label}
        </button>
      {/each}
    </div>
    {#if !loading && maxSavingPct > 0}
      <p class="upto">Pagando {cycle} ahorras hasta <b>{maxSavingPct}%</b>, según el plan.</p>
    {/if}
    {#if !loading && livePricing.options.length > 1}
      <label class="ctry">
        <span class="ctry-txt">Precios para</span>
        <span class="ctry-box">
        {#key chosenCountry}
        {#if countryFlagSrc(chosenCountry)}
          <img class="ctry-flag flag-in" src={countryFlagSrc(chosenCountry)} alt="" width="20" height="15" />
        {:else}
          <svg class="ctry-flag globe flag-in" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>
        {/if}
        {/key}
        <select  value={chosenCountry} onchange={(e) => setPricingCountry(e.currentTarget.value)}>
          {#each livePricing.options as o (o.code)}<option value={o.code}>{o.label} ({o.currency})</option>{/each}
        </select>
        </span>
      </label>
    {/if}
  </div>

  <div class="plans">
    {#each plans as p, i (p.id)}
      {@const saving = loading ? null : savingOf(p)}
      <!-- Tocar la tarjeta la resalta (también su columna en Comparar planes). Con teclado: "Ver beneficios". -->
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
      <article class="plan" class:match={fit?.id === p.id} aria-label={`Plan ${p.name}`} onclick={() => elegir(p.id)}>
        {#if fit?.id === p.id}<span class="pop mine-tag">TU PLAN</span>{:else if p.highlight}<span class="pop">MÁS POPULAR</span>{/if}
        <span class="tag">{p.tagline}</span>
        <h3>{p.name}</h3>
        <div class="size">{sizeLabel(p, i)} alumnos activos</div>
        {#if saving && saving.amount > 0}<span class="save">Te ahorras {money(saving.amount)}</span>
        {:else if !loading && cycle !== 'mensual' && priceOf(p) !== null}<span class="save none">Sin descuento {cycle}</span>{/if}
        <!-- Al cambiar de país el monto se vuelve a dibujar con una entrada corta, escalonada por tarjeta. -->
        {#key country}
        <div class="amt price-in" style={`animation-delay: ${i * 50}ms`}>{#if priceOf(p) === null && !loading}<span class="ask">Consulta el precio</span>{:else}{@render amount(priceOf(p))} <small>{#if !loading}{code}{' '}{/if}/ mes</small>{#if saving && saving.amount > 0} <s class="was">{money(saving.monthly)}</s>{/if}{/if}</div>
        {/key}
        {#if cycle !== 'mensual' && priceOf(p) !== null}
          <p class="per">Se cobra {@render amount((priceOf(p) ?? 0) * months)} {cycle === 'trimestral' ? 'cada 3 meses' : 'una vez al año'}</p>
        {/if}
        <div class="key">
          <p>{p.whatsappIncluded?.total} mensajes de WhatsApp al mes</p>
          {#if hasFeature(p, 'Tienda online') && hasFeature(p, 'Agenda de reservas')}<p class="plus"><b>+</b> Tienda online y agenda de reservas</p>{/if}
        </div>
        <a
          class="btn plan-btn"
          class:mine={fit?.id === p.id}
          href={tierFor(p) ? `/registro?plan=${tierFor(p)}&ciclo=${cycle}&pais=${signupCode}` : `/agenda?plan=${p.id}${signupCode ? `&pais=${signupCode}` : ""}`}
          onclick={() => !tierFor(p) && trackAgendaClick(`pricing_plan_${p.id}`)}
          >Elegir {p.name.replace('Flow ', '')}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a
        >
        <!-- Con registro directo, quien prefiere hablar antes sigue teniendo la llamada. -->
        {#if tierFor(p)}
          <a class="plan-alt" href={`/agenda?plan=${p.id}`} onclick={() => trackAgendaClick(`pricing_plan_${p.id}`)}>o agenda una llamada</a>
        {/if}
        <button type="button" class="plan-ben" onclick={() => verBeneficios(p.id)}>Ver beneficios ↓</button>
      </article>
    {/each}
  </div>

  {#if trialDays && signupOpen}
    <div class="trial">
      <p><b>¿Aún no sabes qué plan elegir?</b> Pruébalo gratis {trialDays} días, sin tarjeta. La prueba no incluye portal de alumnos, WhatsApp ni asistencia por geolocalización.</p>
      <a class="btn trial-btn" href={`/registro?pais=${signupCode}`}>Empezar prueba gratis</a>
    </div>
  {/if}

  <!-- Medio de pago: tarjeta por defecto vía dLocal. En Perú, otros medios llevan recargo. -->
  <div class="pay-note">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
    <div>
      <p><b>Pagas con tarjeta, con cobro automático.</b> Lo procesa dLocal (certificada PCI DSS): FlowPass no guarda los datos de tu tarjeta.</p>
      {#if country === 'US'}
        <p class="pay-pe">Se cobra en USD; dLocal puede mostrarlo en tu moneda local al pagar.</p>
      {/if}
      {#if country === 'PE'}
        <p class="pay-pe">Casos puntuales en Perú: Yape, Plin o transferencia, desde +S/10 al mes.</p>
      {/if}
    </div>
  </div>

  {#snippet fl(label: string)}<span class="fl"><svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html fIcons[label]}</svg>{label}</span>{/snippet}
  <details class="compare" bind:this={compareEl} bind:open={compareOpen}>
    <summary><span class="cmp-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16M15 4v16"/></svg></span><span class="cmp-sum"><b>Comparar planes</b><small>Todo lo que incluye cada plan, lado a lado</small></span></summary>
    <div class="cmp-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col"><span class="sr">Característica</span></th>
            {#each plans as p, i (p.id)}<th scope="col" class={`c${i}`} class:hl={fit?.id === p.id}><button type="button" class="col-pick" aria-pressed={fit?.id === p.id} onclick={() => elegir(p.id)}>{p.name.replace('Flow ', '')}</button></th>{/each}
          </tr>
        </thead>
        <tbody>
          <tr class="grp"><th scope="rowgroup" colspan="5">Tamaño</th></tr>
          <tr><th scope="row">Alumnos activos</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{sizeLabel(p, i)}</td>{/each}</tr>
          <tr><th scope="row">Alumnos registrados</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{p.registeredStudents?.replace(' alumnos registrados', '')}</td>{/each}</tr>
          <tr><th scope="row">Accesos para tu equipo</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{p.teamSeats ? `Hasta ${p.teamSeats}` : 'Ilimitados'}</td>{/each}</tr>
          <tr class="grp"><th scope="rowgroup" colspan="5">WhatsApp</th></tr>
          <tr><th scope="row">Mensajes al mes</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}><b>{p.whatsappIncluded?.total}</b></td>{/each}</tr>
          <tr><th scope="row">Automáticos</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{p.whatsappIncluded?.auto}</td>{/each}</tr>
          <tr><th scope="row">Manuales</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{p.whatsappIncluded?.manual}</td>{/each}</tr>
          <tr class="grp"><th scope="rowgroup" colspan="5">Funciones</th></tr>
          {#each ['Alumnos, asistencia y membresías', 'Portal de alumnos (web y app)', 'Ventas, ingresos, gastos e inventario', 'Estadísticas y reportes', 'Flowy, asistente de IA (beta)'] as f (f)}
            <tr><th scope="row">{@render fl(f)}</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}><span class="yes" aria-label="Incluido">✓</span></td>{/each}</tr>
          {/each}
          <!-- Desde Flow Lite: el ✓ sale de las features de cada plan (pricingData.js) -->
          {#each [['Varias membresías por alumno', 'Membresías simultáneas'], ['Tienda online con pedidos', 'Tienda online'], ['Agenda de reservas por clase', 'Agenda de reservas']] as [f, feature] (f)}
            <tr><th scope="row">{@render fl(f)}</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{#if hasFeature(p, feature)}<span class="yes" aria-label="Incluido">✓</span>{:else}<span class="nope" aria-label="No incluido">–</span>{/if}</td>{/each}</tr>
          {/each}
          {#if country === 'PE'}
          <tr class="same"><th scope="row">{@render fl('Facturación SUNAT')}</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>Opcional · desde S/30</td>{/each}</tr>
          {/if}
          <tr class="same"><th scope="row">{@render fl('Sedes adicionales')}</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{country === 'PE' ? 'Opcional · desde S/30 por sede' : 'Opcional · a consultar'}</td>{/each}</tr>
          <tr class="grp"><th scope="rowgroup" colspan="5">Soporte</th></tr>
          <tr><th scope="row">Nivel de soporte</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}>{p.features.find((f) => f.label.startsWith('Soporte'))?.label.replace('Soporte ', '')}</td>{/each}</tr>
          <tr class="grp"><th scope="rowgroup" colspan="5">Precio</th></tr>
          <tr><th scope="row">Al mes</th>{#each plans as p, i (p.id)}<td class={`c${i}`} class:hl={fit?.id === p.id}><b>{@render amount(priceOf(p))}</b></td>{/each}</tr>
        </tbody>
      </table>
    </div>
    <p class="cmp-note">¿Abres otra sede? Súmala cuando la necesites. Cada sede paga según su propio tamaño: si tu sede principal es grande y abres una pequeña, esa sede suma desde S/30.</p>
  </details>

  <!-- Extras y cotizador: plegados para que lo primero sea simple (tu plan y su precio) -->
  <details class="more">
    <summary><span>¿Sedes, facturación SUNAT o más mensajes? <b>Arma tu cotización</b></span></summary>
    <div class="more-body">
    <div class="extras" class:three={country === 'PE'}>
      {#if enterprise}
        <div class="extra ent">
          <span class="x-tag">Flow Enterprise</span>
          <h3>¿Más de {plans.at(-1)?.maxActiveStudents} alumnos activos o varias marcas?</h3>
          <p>Sedes ilimitadas incluidas, reportes consolidados, migración asistida y desarrollo a medida.</p>
          <a class="btn ent-btn" href={waLink('¡Hola! Quiero conocer Flow Enterprise.')} target="_blank" rel="noopener noreferrer" onclick={() => trackContact('pricing_plan_enterprise')}>Hablar con el equipo</a>
        </div>
      {/if}
      <div class="extra">
        <span class="x-tag">Extra · WhatsApp</span>
        <h3>¿Te quedas corto de mensajes?</h3>
        <p>Suma un pack de recordatorios al mes, solo si lo necesitas.{#if !loading && perMessage}{' '}Cada mensaje extra cuesta <b>{perMessage}{packCode}</b>:{/if}</p>
        <div class="packs">
          {#each whatsappPackages as w (w.name)}<span><b>+{w.reminders}</b>{#if packPrice(w) === undefined}consulta el precio{:else}{@render amount(packPrice(w))}{packCode} / mes{/if}</span>{/each}
        </div>
      </div>
      {#if country === 'PE'}
        <div class="extra">
          <span class="x-tag">Extra · Solo Perú</span>
          <h3>Facturación electrónica SUNAT</h3>
          <p>Todos los planes se pueden conectar con SUNAT para emitir boletas y facturas. Pagas según cuántos comprobantes emites:</p>
          <div class="packs">
            {#each sunatPackages as s (s.vouchers)}<span><b>{s.vouchers}</b>comprobantes · S/{s.prices.PE}</span>{/each}
          </div>
        </div>
      {/if}
    </div>

    <!-- Cotizador -->
    <div class="quote" id="cotizador">
      <div class="q-form">
        <p class="eyebrow">Arma tu plan</p>
        <h3>Calcula cuánto pagarías al mes.</h3>

        <fieldset>
          <legend>1. Tu plan</legend>
          <div class="seg" role="group" aria-label="Plan">
            {#each plans as p (p.id)}
              <button type="button" aria-pressed={qPlan.id === p.id} onclick={() => (quotePlan = p.id)}>{p.name.replace('Flow ', '')}</button>
            {/each}
          </div>
          <p class="hint">
            Hasta {qPlan.maxActiveStudents} alumnos activos · {qPlan.whatsappIncluded?.total} mensajes de WhatsApp · {qPlan.teamSeats ? `hasta ${qPlan.teamSeats} accesos` : 'accesos a medida'}
          </p>
        </fieldset>

        {#if showSites}
        <fieldset>
          <legend>2. ¿Tienes o vas a abrir otra sede?</legend>
          <div class="seg" role="group" aria-label="Sedes adicionales">
            <button type="button" aria-pressed={!hasSites} onclick={() => (hasSites = false)}>No, solo una</button>
            <button type="button" aria-pressed={hasSites} onclick={() => (hasSites = true)}>Sí</button>
          </div>
          {#if hasSites}
            <div class="sites">
              {#each sites as _, i (i)}
                <div class="site-row">
                  <label for={`sede-${i}`}>Sede {i + 2}</label>
                  <select id={`sede-${i}`} bind:value={sites[i]}>
                    {#each plans as p (p.id)}
                      <option value={p.id}>Hasta {p.maxActiveStudents} alumnos{country === 'PE' && p.extraSiteFee?.PE ? ` · ${money(p.extraSiteFee.PE)}` : ''}</option>
                    {/each}
                  </select>
                  {#if sites.length > 1}
                    <button type="button" class="rm" aria-label={`Quitar sede ${i + 2}`} onclick={() => (sites = sites.filter((_, j) => j !== i))}>×</button>
                  {/if}
                </div>
              {/each}
              {#if sites.length < 10}
                <button type="button" class="add" onclick={() => (sites = [...sites, 'pocket'])}>+ Agregar otra sede</button>
              {/if}
            </div>
          {/if}
          <p class="hint">Cada sede paga según su tamaño, desde S/30. Tiene sus propios alumnos, mensajes y accesos.</p>
        </fieldset>
        {/if}

        {#if country === 'PE'}
          <fieldset>
            <legend>{showSites ? 3 : 2}. ¿Necesitas emitir boletas y facturas con SUNAT?</legend>
            <div class="seg" role="group" aria-label="Comprobantes SUNAT">
              <button type="button" aria-pressed={sunat === 0} onclick={() => (sunat = 0)}>No</button>
              {#each sunatPackages as s (s.vouchers)}
                <button type="button" aria-pressed={sunat === s.vouchers} onclick={() => (sunat = s.vouchers)}>{s.vouchers}</button>
              {/each}
            </div>
            <p class="hint">Comprobantes al mes. Depende de cuánto facturas.</p>
          </fieldset>
        {/if}

        <fieldset>
          <legend>{(showSites ? 3 : 2) + (country === 'PE' ? 1 : 0)}. ¿Mensajes de WhatsApp extra?</legend>
          <div class="seg" role="group" aria-label="Pack de WhatsApp">
            <button type="button" aria-pressed={waPack === 0} onclick={() => (waPack = 0)}>No</button>
            {#each whatsappPackages as w (w.name)}
              <button type="button" aria-pressed={waPack === w.reminders} onclick={() => (waPack = w.reminders)}>+{w.reminders}</button>
            {/each}
          </div>
          <p class="hint">Tu plan ya trae {qPlan.whatsappIncluded?.total} al mes. Suma un pack solo si te quedas corto.</p>
        </fieldset>
      </div>

      <aside class="q-sum" aria-live="polite">
        <p class="q-title">Tu cotización</p>
        <ul>
          {#each quote.lines as [a, b] (a)}<li><span>{a}</span><b>{b}</b></li>{/each}
        </ul>
        <div class="q-total"><span>Total al mes</span><b>{@render amount(quote.total)}{quote.pending ? ' + a consultar' : ''}</b></div>
        <p class="q-foot">
          {taxLine}
          {cycle === 'mensual' ? 'Sin permanencia.' : `El plan se cobra ${cycle === 'trimestral' ? 'cada 3 meses' : 'una vez al año'}; los extras, mes a mes.`}
          {quote.pending ? 'El precio por sede fuera de Perú te lo damos por WhatsApp.' : ''}
          Pago con tarjeta vía dLocal.{country === 'PE' ? ` Sin tarjeta (Yape, Plin o transferencia): +${money(qPlan.nonCardFee?.PE ?? 0)} al mes.` : ''}
        </p>
        <a class="btn wa-btn" href={waLink(quoteText)} target="_blank" rel="noopener noreferrer" onclick={() => trackContact('pricing_quote')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4 5.2 5.2 0 0 0 3.2.7 2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" /></svg>
          Hablar con un asesor
        </a>
        <p class="wa-note">Te llega esta cotización por WhatsApp y te responde una persona.</p>
      </aside>
    </div>

    </div>
  </details>
</section>

<style>
  /* Skeleton de monto: mismo alto de línea que el precio para no mover el layout. */
  .ask { font-size: 20px; font-family: var(--body); color: var(--fg-2); }
  .skel { display: inline-block; width: 4.5ch; height: 0.85em; vertical-align: -0.05em; border-radius: 6px; background: var(--line); animation: skel-pulse 1.2s ease-in-out infinite; }
  @keyframes skel-pulse { 50% { opacity: 0.45; } }
  @media (prefers-reduced-motion: reduce) { .skel { animation: none; } }
  .finder { margin-top: 36px; padding: 22px 24px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); display: grid; gap: 12px; }
  .finder label { font-weight: 600; }
  .finder label .def { font-weight: 400; color: var(--fg-3); font-size: 0.9em; }
  .mine-tag { background: #01f59e; color: #04150e; }
  .finder-row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; }
  .finder input { flex: 1 1 260px; min-width: 0; accent-color: var(--accent-text); }
  .finder output { font-size: 15px; color: var(--fg-2); }
  .finder output b { color: var(--fg); font-variant-numeric: tabular-nums; }
  .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; margin-top: 22px; }
  .upto { font-size: 14px; color: var(--fg-2); }
  .ctry { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--fg-2); }
  /* Bandera y país dentro de una misma caja, con el mismo borde que el selector de ciclo */
  .ctry-box { display: inline-flex; align-items: center; gap: 8px; min-width: 0; padding-left: 12px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); transition: border-color 0.15s; }
  .ctry-box:hover { border-color: var(--fg-3); }
  .ctry-box:has(select:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
  .ctry select { appearance: none; field-sizing: content; min-width: 0; min-height: 42px; padding: 0 30px 0 0; border: 0; border-radius: 10px; outline: none; font: inherit; font-weight: 700; color: var(--fg); cursor: pointer;
    background: transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center; }
  .ctry select option { color: #111; }
  .ctry .ctry-flag { flex: none; display: block; width: 20px; height: 15px; min-height: 15px; object-fit: cover; border-radius: 3px; box-shadow: 0 0 0 1px var(--line); }
  .ctry .globe { width: 18px; height: 18px; min-height: 18px; }
  .ctry .globe { box-shadow: none; color: var(--fg-2); }
  /* Cambio de país: la bandera hace un pequeño rebote y los montos entran desde abajo */
  .flag-in { animation: flag-pop 320ms cubic-bezier(0.34, 1.56, 0.64, 1); }
  .price-in { animation: price-in 280ms ease-out both; }
  @keyframes flag-pop { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes price-in { from { transform: translateY(8px); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .flag-in, .price-in { animation: none; } }
  .upto b { color: var(--accent-text); }

  .plans { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 28px; }
  .plan { position: relative; border: 1px solid var(--line); border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 8px; background: var(--panel); }
  .plan { cursor: pointer; transition: border-color 0.2s, box-shadow 0.2s; }
  .plan.match { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
  .pop { position: absolute; top: -11px; left: 20px; background: var(--fg); color: var(--bg); font-size: 11px; font-weight: 700; letter-spacing: 0.06em; padding: 3px 10px; border-radius: 999px; }
  .tag { font-size: 12px; color: var(--fg-3); }
  .plan h3 { font-size: 22px; }
  .size { font-family: var(--display); font-size: 20px; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
  .amt { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 6px; font-family: var(--display); font-size: 36px; letter-spacing: -0.02em; margin-top: 8px; font-variant-numeric: tabular-nums; }
  .amt small { font-family: var(--body); font-size: 14px; color: var(--fg-3); letter-spacing: 0; white-space: nowrap; }
  .per { font-size: 12px; color: var(--fg-3); }
  .save { align-self: flex-start; white-space: nowrap; margin-top: 8px; padding: 4px 10px; border-radius: 8px; font-size: 13px; font-weight: 700; background: color-mix(in srgb, #01f59e 18%, transparent); color: var(--accent-text); }
  /* Plan sin descuento en el ciclo elegido: mismo lugar que "Te ahorras", en gris */
  .save.none { font-weight: 600; background: var(--bg-2); color: var(--fg-3); }
  .was { white-space: nowrap; font-family: var(--body); font-size: 15px; color: var(--fg-3); letter-spacing: 0; }
  .key { font-size: 14px; color: var(--fg-2); padding-top: 12px; border-top: 1px solid var(--line); }
  .key p { margin: 0; }
  .key .plus { margin-top: 4px; color: var(--fg); font-weight: 600; }
  .plan .btn { margin-top: auto; justify-content: center; }
  /* Todos los planes con botón sólido; el que le corresponde, en verde */
  .plan-btn { background: var(--fg); color: var(--bg); border-radius: 999px; }
  .plan-btn.mine { background: #01f59e; color: #04150e; }
  .plan-alt { margin-top: 10px; text-align: center; font-size: 13.5px; color: var(--fg-2); text-decoration: underline; text-underline-offset: 3px; }
  .plan-alt:hover { color: var(--fg); }
  /* Sutil, como "o agenda una llamada": el botón de color sigue siendo "Elegir". */
  .plan-ben { align-self: center; margin-top: 8px; padding: 6px 10px; border: 0; background: none; font: inherit; font-size: 13.5px; color: var(--fg-2); cursor: pointer; border-radius: 8px; }
  .plan-ben:hover { color: var(--fg); text-decoration: underline; text-underline-offset: 3px; }
  /* En la tarjeta de tu plan, en verde como el resto de la tarjeta. */
  .plan.match .plan-ben { color: var(--accent-text); font-weight: 600; }
  .plan-ben:focus-visible { outline: 2px solid var(--accent-text); outline-offset: 2px; }
  .compare { scroll-margin-top: 110px; }
  .trial { margin-top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding: 18px 22px; border: 1px solid rgba(1, 245, 158, 0.35); border-radius: 18px; background: rgba(1, 245, 158, 0.06); }
  .trial p { margin: 0; color: var(--fg-2); }
  .trial b { color: var(--fg); }
  .trial-btn { background: #01f59e; color: #04150e; border-radius: 999px; }
  .pay-note { margin-top: 18px; display: flex; gap: 12px; align-items: flex-start; padding: 16px 20px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); font-size: 14px; }
  .pay-note svg { flex: none; margin-top: 2px; color: var(--accent-text); }
  .pay-note p { margin: 0; color: var(--fg-2); }
  .pay-note b { color: var(--fg); }
  .pay-note .pay-pe { margin-top: 6px; }

  .more { margin-top: 18px; border: 1px solid var(--line); border-radius: 16px; background: var(--panel); }
  .more summary { cursor: pointer; list-style: none; padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 15px; color: var(--fg-2); }
  .more summary b { color: var(--fg); }
  .more summary::-webkit-details-marker { display: none; }
  .more summary::after { content: '+'; color: var(--accent-text); font-size: 20px; line-height: 1; flex: none; }
  .more[open] summary { border-bottom: 1px solid var(--line); }
  .more[open] summary::after { content: '–'; }
  .more-body { padding: 4px 18px 22px; }
  .more-body > :first-child { margin-top: 18px; }
  .compare { margin-top: 18px; border: 1.5px solid color-mix(in srgb, #01f59e 55%, transparent); border-radius: 16px; background: var(--panel); overflow: hidden; }
  /* Fila de acordeón (como "Arma tu cotización"), no botón: el verde relleno se leía como "comprar". */
  .compare summary { cursor: pointer; list-style: none; padding: 16px 22px; display: flex; justify-content: space-between; align-items: center; gap: 12px; border-radius: 16px; transition: background 0.2s; }
  .compare summary::-webkit-details-marker { display: none; }
  .compare summary:hover { background: color-mix(in srgb, #01f59e 16%, var(--panel)); }
  .compare summary { justify-content: flex-start; background: color-mix(in srgb, #01f59e 10%, var(--panel)); }
  .cmp-sum { flex: 1; }
  .cmp-ico { flex: none; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: #01f59e; color: #0b0b12; }
  .cmp-ico svg { width: 22px; height: 22px; }
  .compare summary:focus-visible { outline: 2px solid var(--accent-text); outline-offset: -2px; }
  .cmp-sum { display: flex; flex-direction: column; gap: 2px; }
  .cmp-sum b { font-size: 18px; color: var(--fg); }
  .cmp-sum small { font-size: 13.5px; color: var(--fg-2); }
  /* Flecha en un círculo: dice "se abre", no "se compra". */
  .compare summary::after {
    content: ''; flex: none; width: 36px; height: 36px; border-radius: 50%; border: 0;
    background: #01f59e url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230b0b12' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / 18px no-repeat;
    transition: transform 0.25s;
  }
  .compare[open] summary { border-bottom: 1px solid color-mix(in srgb, #01f59e 35%, transparent); border-radius: 16px 16px 0 0; }
  .compare[open] summary::after { transform: rotate(180deg); }
  @media (prefers-reduced-motion: reduce) { .compare summary::after { transition: none; } }
  .col-pick { border: 0; background: none; font: inherit; color: inherit; cursor: pointer; padding: 6px 10px; border-radius: 8px; }
  .col-pick:hover { text-decoration: underline; text-underline-offset: 3px; }
  .col-pick:focus-visible { outline: 2px solid var(--accent-text); outline-offset: 2px; }
  .cmp-wrap { overflow-x: auto; }
  .fl { display: inline-flex; align-items: center; gap: 10px; }
  .fi { flex: none; width: 20px; height: 20px; color: var(--accent-text); }
  table { width: 100%; border-collapse: collapse; font-size: 14px; min-width: 560px; }
  th, td { padding: 11px 14px; text-align: center; border-bottom: 1px solid var(--line); font-variant-numeric: tabular-nums; }
  thead th { font-family: var(--display); font-size: 16px; background: var(--panel); }
  tbody th { text-align: left; font-weight: 500; color: var(--fg-2); position: sticky; left: 0; background: var(--panel); min-width: 150px; }
  tr.grp th { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--fg-3); padding-top: 20px; position: static; }
  tbody td { background: var(--panel); }
  /* Plan elegido: solo su columna se pinta, con bordes laterales verdes y cabecera verde sólida. */
  .hl, tbody td.hl { background: color-mix(in srgb, #01f59e 16%, var(--panel)); color: var(--fg); font-weight: 600; box-shadow: inset 2px 0 0 #01f59e, inset -2px 0 0 #01f59e; }
  tbody tr:last-child td.hl { box-shadow: inset 2px 0 0 #01f59e, inset -2px 0 0 #01f59e, inset 0 -2px 0 #01f59e; }
  thead th.hl { background: #01f59e; color: #0b0b12; box-shadow: none; border-radius: 12px 12px 0 0; }
  thead th:not(.hl) .col-pick { border: 1px solid var(--line); }
  thead th:not(.hl) .col-pick:hover { border-color: #01f59e; text-decoration: none; }
  .yes { color: var(--accent-text); font-weight: 700; }
  .nope { color: var(--fg-3); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .cmp-note { padding: 14px 22px 18px; font-size: 13.5px; color: var(--fg-2); }

  .extras { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
  .extras.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .extra { border: 1px solid var(--line); border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 10px; align-items: flex-start; background: var(--panel); box-shadow: var(--shadow); }
  .x-tag { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #fff; background: #531dd8; padding: 4px 10px; border-radius: 999px; }
  .ent { background: #09090f; border-color: #09090f; color: #fff; }
  .ent .x-tag { background: #01f59e; color: #04150e; }
  .ent h3 { color: #fff; }
  .extra.ent p { color: rgba(255, 255, 255, 0.75); }
  .ent-btn { margin-top: auto; background: #01f59e; color: #04150e; border-radius: 999px; }
  .extra h3 { font-size: 19px; }
  .extra p { color: var(--fg-2); font-size: 14.5px; }
  .packs { display: flex; flex-wrap: wrap; gap: 8px; }
  .packs span { border: 1px solid color-mix(in srgb, #531dd8 30%, var(--line)); background: color-mix(in srgb, #531dd8 7%, var(--panel)); border-radius: 10px; padding: 8px 12px; font-size: 13px; font-variant-numeric: tabular-nums; }
  .packs b { display: block; font-size: 14px; }

  .quote { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 20px; margin-top: 28px; align-items: start; }
  .q-form { border: 1px solid var(--line); border-radius: 16px; padding: 28px; background: var(--panel); display: grid; gap: 22px; }
  .q-form h3 { font-size: 24px; margin-top: -10px; }
  fieldset { border: 0; padding: 0; margin: 0; display: grid; gap: 10px; min-width: 0; }
  legend { font-weight: 700; font-size: 15px; padding: 0; margin-bottom: 10px; }
  .hint { font-size: 13px; color: var(--fg-3); }
  .sites { display: grid; gap: 8px; }
  .site-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .site-row label { font-size: 14px; color: var(--fg-2); min-width: 56px; }
  .site-row select { flex: 1 1 200px; min-width: 0; padding: 9px 10px; border-radius: 9px; border: 1px solid var(--line); background: var(--bg); color: var(--fg); font: 500 14px var(--body); }
  .rm { appearance: none; width: 34px; height: 34px; border-radius: 9px; border: 1px solid var(--line); background: none; color: var(--fg-2); font-size: 18px; cursor: pointer; }
  .add { appearance: none; justify-self: start; background: none; border: 1px dashed var(--line); border-radius: 9px; padding: 8px 14px; color: var(--accent-text); font: 600 14px var(--body); cursor: pointer; }
  .q-sum { position: sticky; top: 96px; border: 1px solid var(--accent); border-radius: 16px; padding: 26px; background: var(--panel); display: flex; flex-direction: column; gap: 14px; }
  .q-title { font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 700; color: var(--accent-text); }
  .q-sum ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .q-sum li { display: flex; justify-content: space-between; gap: 14px; font-size: 14.5px; color: var(--fg-2); }
  .q-sum li b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .q-total { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; border-top: 1px solid var(--line); padding-top: 14px; }
  .q-total b { font-family: var(--display); font-size: 34px; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .q-foot { font-size: 12.5px; color: var(--fg-3); }
  .q-sum .btn { justify-content: center; }
  .wa-btn { background: #01f59e; color: #04150e; border-radius: 999px; }
  .wa-note { font-size: 12px; color: var(--fg-3); text-align: center; margin-top: -6px !important; }
  @media (max-width: 900px) {
    .plans { grid-template-columns: 1fr 1fr; }
    .extras, .extras.three, .quote { grid-template-columns: 1fr; }
    .q-sum { position: static; }
  }
  /* Celular: una tarjeta por fila, compacta (nombre y precio arriba, botón abajo) */
  @media (max-width: 560px) {
    .finder { margin-top: 18px; padding: 12px 14px; gap: 6px; border-radius: 12px; }
    .finder label { font-size: 13px; line-height: 1.4; }
    .finder-row { gap: 6px; }
    .finder output { font-size: 12.5px; line-height: 1.45; }
    .controls { margin-top: 14px; gap: 8px; }
    /* Ciclo de pago y país en una sola fila compacta */
    .controls { justify-content: space-between; }
    .controls .seg { display: flex; flex-wrap: nowrap; flex: none; }
    .controls .seg button { padding: 8px 10px; font-size: 12px; white-space: nowrap; }
    .controls .upto { order: 3; flex-basis: 100%; }
    .plans { grid-template-columns: 1fr; gap: 14px; margin-top: 20px; }
    .plan {
      display: grid;
      grid-template-columns: 1fr auto;
      grid-template-areas: 'name amt' 'size size' 'save save' 'per per' 'key key' 'btn btn' 'alt alt' 'ben ben';
      gap: 2px 12px;
      padding: 16px;
      border-radius: 14px;
    }
    .tag { display: none; }
    .plan h3 { grid-area: name; font-size: 18px; align-self: end; }
    .size { grid-area: size; font-size: 13.5px; font-family: var(--body); font-weight: 600; }
    .size { margin-top: 6px; }
    .amt { grid-area: amt; font-size: 24px; margin: 0; text-align: right; justify-content: flex-end; align-self: end; }
    .amt small { font-size: 11px; }
    .per { grid-area: per; font-size: 11.5px; }
    .save { grid-area: save; justify-self: start; margin-top: 6px; font-size: 12px; }
    .was { display: none; }
    .upto { font-size: 12.5px; }
    .ctry { margin-left: 0; font-size: 12.5px; min-width: 0; }
    .ctry select { max-width: 100%; min-height: 38px; text-overflow: ellipsis; }
    .ctry-box { padding-left: 10px; gap: 6px; }
    .key { grid-area: key; font-size: 13px; margin-top: 8px; padding-top: 10px; }
    .plan .btn { grid-area: btn; margin-top: 10px; padding: 10px 14px; font-size: 13.5px; }
    .plan-alt { grid-area: alt; margin-top: 8px; font-size: 12.5px; }
    .plan-ben { grid-area: ben; justify-self: center; margin-top: 4px; font-size: 12.5px; }
    .q-form { padding: 18px 16px; gap: 18px; }
    .q-form h3 { font-size: 20px; }
    legend { font-size: 14px; margin-bottom: 8px; }
    .hint { font-size: 12px; }
    .q-form .seg { display: flex; width: 100%; flex-wrap: nowrap; }
    .q-form .seg button { flex: 1; padding: 8px 2px; font-size: 12px; white-space: nowrap; }
    .q-sum { padding: 18px 16px; }
    .q-sum li { font-size: 13px; }
    .q-total b { font-size: 28px; }
    /* Celular: cada fila = nombre arriba y los 4 planes lado a lado debajo */
    .cmp-wrap { overflow: visible; }
    table, thead, tbody { display: block; min-width: 0; font-size: 11.5px; }
    tr { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-bottom: 1px solid var(--line); }
    th, td { border: 0; padding: 3px 2px 8px; }
    thead th:first-child { display: none; }
    thead th { font-size: 12px; padding: 10px 2px; }
    tbody th { grid-column: 1 / -1; position: static; min-width: 0; padding: 8px 14px 2px; font-size: 11px; color: var(--fg-3); background: none; }
    tr.grp { border-bottom: 0; }
    /* Filas iguales en todos los planes: un solo valor a lo ancho */
    tr.same td { display: none; }
    tr.same td:nth-of-type(1) { display: block; grid-column: 1 / -1; background: none; }
    tr.grp th { padding: 14px 14px 2px; font-size: 10px; color: var(--accent-text); }
    /* Celular: la celda del plan elegido es una pastilla verde, sin bordes de columna. */
    .hl, tbody td.hl, tbody tr:last-child td.hl { box-shadow: none; border-radius: 8px; margin: 0 2px 6px; padding: 4px 2px; }
    thead th.hl { border-radius: 10px; margin: 6px 2px; padding: 4px 2px; }
    thead th .col-pick { padding: 6px 4px; width: 100%; }
    .compare summary { padding: 12px 16px; font-size: 13px; }
    .cmp-sum b { font-size: 16px; }
    .cmp-ico { width: 34px; height: 34px; border-radius: 10px; }
    .cmp-ico svg { width: 19px; height: 19px; }
    .cmp-sum small { font-size: 12px; }
    .compare summary::after { width: 32px; height: 32px; }
  }
</style>
