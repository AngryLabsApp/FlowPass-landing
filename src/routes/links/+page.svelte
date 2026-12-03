<script lang="ts">
  // Página tipo "linktree" de FlowPass: destino del QR del roll-up (vía /qr), de la bio
  // de Instagram y de cualquier material impreso. Va sin Navbar ni popups (ver +layout.svelte).
  // Idea: FlowPass es un *pase*, así que el centro de la página es un pase de acceso
  // (degradé morado→azul de la marca, muescas de ticket y línea troquelada). Todo lo
  // demás va claro y en calma alrededor para que el pase sea lo único que destaque.
  import logo from '$lib/assets/icons/logo-icon.svg';
  import LogoMarquee from '$lib/components/home/LogoMarquee.svelte';
  import { siteConfig } from '$lib/config/site';
  import { ArrowUpRight, Play } from '@lucide/svelte';

  const waMsg = encodeURIComponent('Hola 👋 Tengo una academia y quiero conocer FlowPass');
  const wa = [
    { country: 'Perú', flag: '/flags/pe.png', href: `${siteConfig.phones.PE.whatsapp}?text=${waMsg}` },
    { country: 'México', flag: '/flags/mx.png', href: `${siteConfig.phones.MX.whatsapp}?text=${waMsg}` }
  ];

  // Video de presentación de la plataforma (YouTube @FlowPass). Se carga solo al tocar
  // play: hasta entonces es una miniatura, así la página abre rápido con datos móviles.
  const VIDEO_ID = 'F56Y1YbWGJs';
  let playing = $state(false);

  const links = [
    { href: '/', label: 'Conoce la web' },
    { href: '/agenda', label: 'Agenda una videollamada' },
    { href: '/#precios', label: 'Planes y precios' }
  ];

  const socials = [
    { href: siteConfig.social.instagram, label: 'Instagram', handle: '@flowpass.app', path: 'M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.9a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8zm0 8.1a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.1-9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z' },
    { href: siteConfig.social.facebook, label: 'Facebook', handle: 'flowpassapp', path: 'M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z' },
    { href: siteConfig.social.tiktok, label: 'TikTok', handle: '@flowpass.app', path: 'M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2-2.8V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a7.9 7.9 0 0 0 4.6 1.5V6.8a4.6 4.6 0 0 1-4.6-4.8z' }
  ];
</script>

<svelte:head>
  <title>FlowPass · Tu academia en un solo lugar</title>
  <meta
    name="description"
    content="Agenda tu demo gratis de FlowPass por WhatsApp (Perú y México). Alumnos, pagos y asistencias de tu academia en un solo lugar."
  />
  <meta name="robots" content="noindex,follow" />
  <meta name="theme-color" content="#f5f3ff" />
  <link rel="canonical" href={`${siteConfig.url}/links`} />
</svelte:head>

<div class="lk">
  <!-- Franja fija arriba: los logos siguen girando mientras se hace scroll -->
  <div class="logos"><LogoMarquee compact title="Más de 50 academias ya usan FlowPass" /></div>

  <main class="col">
    <!-- El pase -->
    <section class="pass" aria-labelledby="pass-title">
      <img class="pass-logo" src={logo} alt="FlowPass" width="1042" height="332" />
      <h1 id="pass-title">Tu academia, en un solo lugar.</h1>
      <p class="pass-sub">Alumnos, pagos y asistencias sin cuadernos ni Excel.</p>

      <div class="cut" aria-hidden="true"></div>

      <p class="pass-cta">Agenda tu demo gratis</p>
      <div class="wa">
        {#each wa as w}
          <a class="wa-btn" href={w.href} target="_blank" rel="noopener">
            <img class="flag" src={w.flag} alt="" width="20" height="14" />
            <span>WhatsApp {w.country}</span>
          </a>
        {/each}
      </div>
    </section>

    <nav class="socials" aria-label="Redes sociales de FlowPass">
      <span class="follow">Síguenos</span>
      {#each socials as s}
        <a href={s.href} target="_blank" rel="noopener" aria-label={`${s.label} ${s.handle}`}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>
        </a>
      {/each}
    </nav>


    <section class="video" aria-label="Video de presentación">
      <div class="player">
        {#if playing}
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title="Presentación de la plataforma FlowPass"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowfullscreen
          ></iframe>
        {:else}
          <button class="poster" type="button" onclick={() => (playing = true)} aria-label="Reproducir el video de presentación de FlowPass">
            <img
              src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
              alt=""
              width="480"
              height="360"
              loading="lazy"
              onerror={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')}
            />
            <span class="play"><Play size={22} fill="currentColor" strokeWidth={0} /></span>
          </button>
        {/if}
      </div>
      <p class="video-cap">Mira cómo funciona en 2 minutos</p>
    </section>

    <nav class="list" aria-label="Más de FlowPass">
      {#each links as l}
        <a href={l.href}>
          <span>{l.label}</span>
          <ArrowUpRight size={18} strokeWidth={2} />
        </a>
      {/each}
    </nav>

    <a class="domain" href="/">flow-pass.com</a>
  </main>
</div>

<style>
  .lk {
    --ground: #f5f3ff;
    --ink: #16123a;
    --muted: #6b6790;
    --violet: #531dd8;
    --blue: #3168f4;
    --mint: #01f59e;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 28px 20px 48px;
    color: var(--ink);
    background: var(--ground);
    font-family: 'OktahNeue', 'Inter', system-ui, sans-serif;
  }
  .col { max-width: 400px; margin: 0 auto; display: flex; flex-direction: column; align-items: stretch; }

  /* ---------- El pase ---------- */
  .pass {
    position: relative;
    padding: 28px 24px 24px;
    border-radius: 26px;
    color: #fff;
    background:
      radial-gradient(120% 80% at 100% 0%, rgba(1, 245, 158, 0.28), transparent 55%),
      linear-gradient(155deg, var(--violet) 0%, #4128e0 45%, var(--blue) 100%);
    box-shadow: 0 28px 50px -28px rgba(83, 29, 216, 0.75);
  }
  /* Logo en blanco: sobre el degradé morado el lazo morado del isotipo se perdía */
  .pass-logo { display: block; width: 116px; height: auto; filter: brightness(0) invert(1); }
  h1 {
    margin: 26px 0 0;
    font-family: 'Epoch', 'Syne', system-ui, sans-serif;
    font-size: clamp(28px, 8vw, 34px);
    line-height: 1.05;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  .pass-sub { margin: 10px 0 0; font-size: 15px; line-height: 1.45; color: rgba(255, 255, 255, 0.78); max-width: 30ch; }

  /* Línea troquelada con muescas a los lados, como un ticket */
  .cut {
    position: relative;
    margin: 24px -24px 20px;
    border-top: 2px dashed rgba(255, 255, 255, 0.28);
  }
  .cut::before,
  .cut::after {
    content: '';
    position: absolute;
    top: -12px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--ground);
  }
  .cut::before { left: -11px; }
  .cut::after { right: -11px; }

  .pass-cta { margin: 0 0 12px; font-size: 14px; font-weight: 600; color: rgba(255, 255, 255, 0.9); }
  .wa { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
  .wa-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 46px;
    padding: 0 10px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 700;
    white-space: nowrap;
    color: #06231a;
    text-decoration: none;
    background: var(--mint);
    transition: transform 0.15s ease;
  }
  .wa-btn + .wa-btn { color: var(--ink); background: #fff; }
  .wa-btn:hover { transform: translateY(-2px); }
  .flag { flex: none; border-radius: 3px; object-fit: cover; }

  /* ---------- Redes ---------- */
  .socials { margin-top: 22px; display: flex; justify-content: center; align-items: center; gap: 4px; }
  .follow { margin-right: 6px; font-size: 13.5px; color: var(--muted); }
  .socials a {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--ink);
    transition: color 0.15s ease, background 0.15s ease;
  }
  .socials a:hover { color: var(--violet); background: rgba(83, 29, 216, 0.08); }

  /* ---------- Logos de clientes: franja fija arriba ---------- */
  .logos {
    position: sticky;
    top: 0;
    z-index: 10;
    margin: -28px -20px 24px;
    padding: 10px 0 8px;
    background: rgba(245, 243, 255, 0.88);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(22, 18, 58, 0.06);
  }
  .logos :global(.marquee) { margin-top: 0; gap: 6px; }
  .logos :global(.mq-title) {
    text-align: center;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0;
    text-transform: none;
    color: var(--muted);
  }
  .logos :global(.mq-track img) { max-height: 30px; }
  /* La página es siempre clara: sin el invertido que el carrusel usa en modo oscuro */
  .lk .logos :global(.marquee.compact .mq-track img) { filter: grayscale(1); mix-blend-mode: multiply; opacity: 0.5; }

  /* ---------- Video ---------- */
  .video { margin-top: 34px; }
  .player {
    position: relative;
    aspect-ratio: 16 / 9;
    border-radius: 18px;
    overflow: hidden;
    background: #e6e2fb;
    box-shadow: 0 18px 40px -26px rgba(22, 18, 58, 0.55);
  }
  .player iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .poster { position: absolute; inset: 0; padding: 0; border: 0; cursor: pointer; background: none; }
  .poster img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .play {
    position: absolute;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    padding-left: 3px;
    border-radius: 50%;
    color: #fff;
    background: var(--violet);
    box-shadow: 0 0 0 8px rgba(255, 255, 255, 0.55);
    transition: transform 0.15s ease;
  }
  .poster:hover .play { transform: scale(1.06); }
  .video-cap { margin: 12px 0 0; text-align: center; font-size: 14px; color: var(--muted); }

  /* ---------- Enlaces: filas simples, no tarjetas ---------- */
  .list { margin-top: 30px; border-top: 1px solid rgba(22, 18, 58, 0.1); }
  .list a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 56px;
    padding: 0 4px;
    border-bottom: 1px solid rgba(22, 18, 58, 0.1);
    font-size: 16px;
    font-weight: 600;
    color: var(--ink);
    text-decoration: none;
    transition: color 0.15s ease, padding 0.15s ease;
  }
  .list a :global(svg) { color: var(--muted); transition: color 0.15s ease; }
  .list a:hover { color: var(--violet); padding-left: 8px; }
  .list a:hover :global(svg) { color: var(--violet); }

  .domain {
    margin-top: 32px;
    align-self: center;
    font-family: 'Epoch', 'Syne', system-ui, sans-serif;
    font-size: 17px;
    color: var(--violet);
    text-decoration: none;
  }

  a:focus-visible,
  button:focus-visible { outline: 3px solid var(--mint); outline-offset: 3px; border-radius: 999px; }

  @media (prefers-reduced-motion: reduce) {
    .wa-btn, .socials a, .list a, .play { transition: none; }
  }
  @media (max-width: 340px) {
    .lk { padding-inline: 14px; }
    .logos { margin-inline: -14px; }
    .pass { padding: 24px 18px 20px; }
    .cut { margin-inline: -18px; }
    h1 { font-size: 26px; }
  }
</style>
