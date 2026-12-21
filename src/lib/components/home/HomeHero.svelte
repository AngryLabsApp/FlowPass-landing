<script lang="ts">
  import heroPhoto from '$lib/assets/images/home/hero.webp';
  import { trackAgendaClick, trackPlayStoreClick, trackAppStoreClick } from '$lib/tracking/track';
  import { siteConfig } from '$lib/config/site';
  import PlayIcon from '$lib/components/PlayIcon.svelte';
  import PlayBadge from '$lib/components/PlayBadge.svelte';
  import AppleIcon from '$lib/components/AppleIcon.svelte';
  import AppStoreBadge from '$lib/components/AppStoreBadge.svelte';
  import MetaBadge from '$lib/components/MetaBadge.svelte';
  import { onMount } from 'svelte';

  // El rubro del titular va rotando: cada visitante ve el suyo. Pasa por las disciplinas con clientes reales
  // y cierra en "negocio" (sirve para todos). Solo disciplinas con clientes reales. Cada una debe entrar en una línea a 360 px.
  const rubros = ['academia de baile', 'dojo', 'escuela de fútbol', 'escuela de música', 'academia de vóley', 'escuela de idiomas', 'club de natación', 'gimnasio de box', 'academia de básquet', 'escuela de patinaje', 'centro fitness', 'negocio'];
  let idx = $state(0);

  onMount(() => {
    // Sin animaciones: se queda en "negocio", que sirve para todos.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { idx = rubros.length - 1; return; }
    const t = setInterval(() => { if (!document.hidden) idx = (idx + 1) % rubros.length; }, 2200);
    return () => clearInterval(t);
  });
</script>

<svelte:head>
  <!-- La foto de portada es el elemento más grande (LCP): se pide primero -->
  <link rel="preload" as="image" href={heroPhoto} type="image/webp" fetchpriority="high" />
</svelte:head>

<!-- Portada: la persona antes que el producto. Foto con gradación de marca encima. -->
<header class="hero">
  <div class="hero-photo" style={`--photo:url(${heroPhoto})`}>
    <div class="media" role="img" aria-label="Dueña de un estudio de danza haciendo las cuentas del mes a mano, de noche, en su casa"></div>
    <div class="copy">
      <p class="kicker"><span class="dot" aria-hidden="true"></span>Para academias de todas las disciplinas en Latinoamérica</p>
      <h1>
        <span class="sr-only">Gestionar tu negocio nunca fue tan fácil.</span>
        <span class="l1" aria-hidden="true">Gestionar tu</span>
        <span class="rot" aria-hidden="true">
          {#each rubros as r, i (r)}<span class:on={i === idx}>{r}</span>{/each}
        </span>
        <span class="l3" aria-hidden="true">nunca fue tan fácil.</span>
      </h1>
      <p class="sub">Tú enseñas. <strong>FlowPass</strong> y <strong>Flowy</strong>, tu asistente de <span class="ia">IA</span>, se encargan de lo aburrido: el trabajo administrativo.</p>
      <div class="ctas">
        <a class="btn pill-green" href="/agenda" onclick={() => trackAgendaClick('hero')}>
          Agenda 15 minutos
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>
        </a>
        <a class="btn pill-white" href="#features">Ver la plataforma</a>
      </div>
      <!-- Sello de IA: lleva a la sección de Flowy. -->
      <a class="ai-chip" href="#flowy"><span><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.4 4.6 2.4 6.9 7 7.5-4.6.6-6.6 2.9-7 7.5-.4-4.6-2.4-6.9-7-7.5 4.6-.6 6.6-2.9 7-7.5Z"/><path d="M19 15.5c.2 1.9 1 2.8 2.8 3-1.8.2-2.6 1.1-2.8 3-.2-1.9-1-2.8-2.8-3 1.8-.2 2.6-1.1 2.8-3Z"/></svg></span>Mira a Flowy en acción</a>
      <p class="trust">Sin permanencia · Operativo 24/7 · Soporte 1 a 1</p>
      <!-- Sello de Meta: sutil, como una línea más de confianza. -->
      <MetaBadge inline class="hero-meta" />
      <!-- Las dos apps, chiquito: no compite con los botones. -->
      <p class="play">
        <PlayIcon size={12} />
        <span>Apps en Google Play:</span>
        <a href={siteConfig.playStore} target="_blank" rel="noopener noreferrer" onclick={() => trackPlayStoreClick('hero')}>para tu academia</a>
        <span aria-hidden="true">·</span>
        <a href={siteConfig.playStoreAlumnos} target="_blank" rel="noopener noreferrer" onclick={() => trackPlayStoreClick('hero_alumnos')}>para tus alumnos</a>
      </p>
      <p class="play play-ios">
        <AppleIcon size={13} />
        <span>Apps en App Store:</span>
        <a href={siteConfig.appStore} target="_blank" rel="noopener noreferrer" onclick={() => trackAppStoreClick('hero')}>para tu academia</a>
        <span aria-hidden="true">·</span>
        <a href={siteConfig.appStoreAlumnos} target="_blank" rel="noopener noreferrer" onclick={() => trackAppStoreClick('hero_alumnos')}>para tus alumnos</a>
      </p>
      <!-- Celular: badge oficial + link chico a la app de alumnos (la línea de arriba se partía). -->
      <div class="play-cel">
        <div class="play-cel-badges">
          <PlayBadge source="hero" small />
          <AppStoreBadge source="hero" small />
        </div>
        <p class="play-cel-alumnos">
          ¿Eres alumno? App de alumnos:
          <a href={siteConfig.playStoreAlumnos} target="_blank" rel="noopener noreferrer" onclick={() => trackPlayStoreClick('hero_alumnos')}><u>Android</u></a>
          <span aria-hidden="true">·</span>
          <a href={siteConfig.appStoreAlumnos} target="_blank" rel="noopener noreferrer" onclick={() => trackAppStoreClick('hero_alumnos')}><u>iPhone</u></a>
        </p>
      </div>
    </div>
  </div>
</header>

<style>
  .hero { padding-block: 88px 0; }
  .hero-photo {
    position: relative;
    max-width: 1280px;
    margin-inline: auto;
    border-radius: 24px;
    overflow: hidden;
    min-height: clamp(540px, 82vh, 780px);
    display: flex;
    align-items: flex-end;
    isolation: isolate;
    background: #09090f;
  }
  .play-cel { display: none; }
  .ai-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    width: fit-content;
    margin: 18px 0 0;
    padding: 7px 14px 7px 10px;
    border-radius: 999px;
    background: rgba(9, 9, 15, 0.45);
    border: 1px solid rgba(1, 245, 158, 0.45);
    color: #fff;
    font-size: 13.5px;
    font-weight: 600;
    text-decoration: none;
    backdrop-filter: blur(6px);
    transition: border-color 0.2s ease, transform 0.2s ease;
  }
  .ai-chip span {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: linear-gradient(135deg, #01f59e, #8b63ff);
    color: #09090f;
  }
  .ai-chip:hover { border-color: #01f59e; transform: translateY(-1px); }
  .copy :global(.hero-meta) { display: flex; width: fit-content; margin-top: 8px; font-size: 13px; color: rgba(255, 255, 255, 0.7); }
  .media {
    position: absolute;
    inset: 0;
    z-index: -2;
    background:
      radial-gradient(28% 34% at 66% 74%, rgba(1, 245, 158, 0.55), transparent 70%),
      radial-gradient(45% 60% at 52% 30%, rgba(83, 29, 216, 0.85), transparent 75%),
      linear-gradient(rgba(83, 29, 216, 0.55), rgba(83, 29, 216, 0.55)),
      var(--photo) 72% center / cover no-repeat;
    background-blend-mode: soft-light, soft-light, soft-light, normal;
  }
  .hero-photo::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
      linear-gradient(180deg, rgba(9, 9, 15, 0.05) 30%, rgba(9, 9, 15, 0.82) 100%),
      linear-gradient(90deg, rgba(9, 9, 15, 0.6), transparent 65%),
      linear-gradient(rgba(83, 29, 216, 0.18), rgba(83, 29, 216, 0.18));
  }
  .copy { padding: clamp(24px, 4vw, 48px); max-width: 760px; color: #fff; }
  .kicker {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.88);
  }
  .kicker .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #01f59e;
    box-shadow: 0 2px 8px rgba(1, 245, 158, 0.55);
  }
  h1 { font-size: clamp(30px, 4.6vw, 66px); margin-top: 16px; color: #fff; }
  h1 > span { display: block; }
  /* El rubro va en su propia línea: los largos ("academia de baile") no empujan el resto. */
  .l3 { color: #01f59e; }
  /* Rubro rotando: todas las palabras en la misma celda (el ancho no salta); entra la activa. */
  h1 > .rot { display: grid; justify-items: start; }
  .rot > span {
    grid-area: 1 / 1;
    white-space: nowrap;
    color: #fff;
    text-decoration: underline;
    text-decoration-color: #01f59e;
    text-decoration-thickness: 0.07em;
    text-underline-offset: 0.12em;
    opacity: 0;
    transform: translateY(0.35em);
    filter: blur(6px);
    transition: opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1), transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), filter 0.5s ease;
  }
  .rot > span.on { opacity: 1; transform: none; filter: none; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) { .rot > span { transition: none; } }
  .sub { margin-top: 18px; font-size: 18px; max-width: 46ch; color: rgba(255, 255, 255, 0.86); }
  .sub strong { color: #fff; font-weight: 700; white-space: nowrap; }
  .sub .ia { color: #01f59e; font-weight: 600; }
  .ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
  .trust { margin-top: 20px; font-size: 13px; color: rgba(255, 255, 255, 0.7); }
  /* Sutil a propósito: no compite con los dos botones. */
  .play { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-top: 10px; font-size: 13px; color: rgba(255, 255, 255, 0.7); }
  .play a { padding: 4px 0; color: #fff; text-decoration: underline; text-decoration-color: rgba(255, 255, 255, 0.35); text-underline-offset: 3px; transition: text-decoration-color 0.2s; }
  .play a:hover { text-decoration-color: #01f59e; }
  .play a:focus-visible { outline: 2px solid #01f59e; outline-offset: 3px; border-radius: 4px; }
  .play-ios { margin-top: 2px; }
  .play-ios :global(svg) { color: #fff; }
  /* Celular: foto arriba, texto abajo sobre negro (la foto no queda tapada). */
  @media (max-width: 560px) {
    .hero { padding-top: 84px; }
    .hero-photo { display: block; min-height: 0; border-radius: 18px; }
    .media {
      position: relative;
      height: 260px;
      background-position: 0 0, 0 0, 0 0, 74% 30%;
      -webkit-mask-image: linear-gradient(#000 55%, transparent);
      mask-image: linear-gradient(#000 55%, transparent);
    }
    .hero-photo::after { display: none; }
    .copy :global(.hero-meta) { font-size: 10.5px; margin-top: 6px; }
    .copy { padding: 0 22px 26px; margin-top: -36px; position: relative; }
    .kicker { font-size: 13px; gap: 8px; align-items: baseline; }
    .kicker .dot { width: 7px; height: 7px; transform: translateY(-1px); }
    .ai-chip { font-size: 12.5px; margin: 14px 0 0; padding: 5px 12px 5px 6px; }
    .ai-chip span { width: 20px; height: 20px; }
    h1 { font-size: clamp(28px, 8.4vw, 36px); margin-top: 16px; }
    .sub { font-size: 14px; margin-top: 12px; }
    .ctas { margin-top: 22px; }
    .ctas { gap: 8px; }
    .ctas .btn { flex: 1 1 100%; justify-content: center; padding: 11px 16px; font-size: 14px; line-height: 1.2; }
    .ctas .btn svg { width: 15px; height: 15px; }
    .trust { font-size: 10.5px; margin-top: 14px; white-space: nowrap; }
    .play { display: none; }
    .play-cel { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin-top: 16px; }
    .play-cel-badges { display: flex; flex-wrap: wrap; gap: 8px; }
    .play-cel-alumnos { margin: 0; font-size: 12px; color: rgba(255, 255, 255, 0.7); }
    .play-cel-alumnos a { padding: 4px 0; color: inherit; text-decoration: none; }
    .play-cel u { color: #fff; text-decoration-color: rgba(255, 255, 255, 0.35); text-underline-offset: 3px; }
    .play-cel-alumnos a:focus-visible { outline: 2px solid #01f59e; outline-offset: 2px; border-radius: 4px; }
  }
</style>
