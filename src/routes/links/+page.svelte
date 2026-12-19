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
    { country: 'México y otros países', flag: '/flags/mx.png', href: `${siteConfig.phones.MX.whatsapp}?text=${waMsg}` }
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

  // Mismos íconos oficiales que usa el footer de la web (src/lib/assets/icons).
  const socials = [
    { href: siteConfig.social.instagram, label: 'Instagram', handle: '@flowpass.app', path: 'M12,2.162c3.204,0,3.584,0.012,4.849,0.07c1.308,0.06,2.655,0.358,3.608,1.311c0.962,0.962,1.251,2.296,1.311,3.608   c0.058,1.265,0.07,1.645,0.07,4.849c0,3.204-0.012,3.584-0.07,4.849c-0.059,1.301-0.364,2.661-1.311,3.608   c-0.962,0.962-2.295,1.251-3.608,1.311c-1.265,0.058-1.645,0.07-4.849,0.07s-3.584-0.012-4.849-0.07   c-1.291-0.059-2.669-0.371-3.608-1.311c-0.957-0.957-1.251-2.304-1.311-3.608c-0.058-1.265-0.07-1.645-0.07-4.849   c0-3.204,0.012-3.584,0.07-4.849c0.059-1.296,0.367-2.664,1.311-3.608c0.96-0.96,2.299-1.251,3.608-1.311   C8.416,2.174,8.796,2.162,12,2.162 M12,0C8.741,0,8.332,0.014,7.052,0.072C5.197,0.157,3.355,0.673,2.014,2.014   C0.668,3.36,0.157,5.198,0.072,7.052C0.014,8.332,0,8.741,0,12c0,3.259,0.014,3.668,0.072,4.948c0.085,1.853,0.603,3.7,1.942,5.038   c1.345,1.345,3.186,1.857,5.038,1.942C8.332,23.986,8.741,24,12,24c3.259,0,3.668-0.014,4.948-0.072   c1.854-0.085,3.698-0.602,5.038-1.942c1.347-1.347,1.857-3.184,1.942-5.038C23.986,15.668,24,15.259,24,12   c0-3.259-0.014-3.668-0.072-4.948c-0.085-1.855-0.602-3.698-1.942-5.038c-1.343-1.343-3.189-1.858-5.038-1.942   C15.668,0.014,15.259,0,12,0z M12,5.838c-3.403,0-6.162,2.759-6.162,6.162c0,3.403,2.759,6.162,6.162,6.162s6.162-2.759,6.162-6.162   C18.162,8.597,15.403,5.838,12,5.838z M12,16c-2.209,0-4-1.791-4-4s1.791-4,4-4s4,1.791,4,4S14.209,16,12,16z' },
    { href: siteConfig.social.facebook, label: 'Facebook', handle: 'flowpassapp', path: 'M24,12.073c0,5.989-4.394,10.954-10.13,11.855v-8.363h2.789l0.531-3.46H13.87V9.86c0-0.947,0.464-1.869,1.95-1.869h1.509   V5.045c0,0-1.37-0.234-2.679-0.234c-2.734,0-4.52,1.657-4.52,4.656v2.637H7.091v3.46h3.039v8.363C4.395,23.025,0,18.061,0,12.073   c0-6.627,5.373-12,12-12S24,5.445,24,12.073z' },
    { href: siteConfig.social.tiktok, label: 'TikTok', handle: '@flowpass.app', path: 'M22.465,9.866c-2.139,0-4.122-0.684-5.74-1.846v8.385c0,4.188-3.407,7.594-7.594,7.594c-1.618,0-3.119-0.51-4.352-1.376  c-1.958-1.375-3.242-3.649-3.242-6.218c0-4.188,3.407-7.595,7.595-7.595c0.348,0,0.688,0.029,1.023,0.074v0.977v3.235  c-0.324-0.101-0.666-0.16-1.023-0.16c-1.912,0-3.468,1.556-3.468,3.469c0,1.332,0.756,2.489,1.86,3.07  c0.481,0.253,1.028,0.398,1.609,0.398c1.868,0,3.392-1.486,3.462-3.338L12.598,0h4.126c0,0.358,0.035,0.707,0.097,1.047  c0.291,1.572,1.224,2.921,2.517,3.764c0.9,0.587,1.974,0.93,3.126,0.93V9.866z' }
  ];
</script>

<svelte:head>
  <title>FlowPass · Tu academia en un solo lugar</title>
  <meta
    name="description"
    content="Agenda tu demo gratis de FlowPass por WhatsApp (Perú, México y LATAM). Alumnos, pagos y asistencias de tu academia en un solo lugar."
  />
  <meta name="robots" content="noindex,follow" />
  <meta name="theme-color" content="#f5f3ff" />
  <link rel="canonical" href={`${siteConfig.url}/links`} />
</svelte:head>

<div class="lk">
  <!-- Franja fija arriba: los logos siguen girando mientras se hace scroll -->
  <div class="logos"><LogoMarquee compact title="Más de 50 academias ya usan FlowPass" /></div>

  <main class="col">
    <!-- Sorteo del evento del momento: se quita borrando este enlace -->
    <a class="raffle" href="/sorteo">
      <span class="raffle-ico" aria-hidden="true">🏐</span>
      <span class="raffle-txt"><strong>Participa en el sorteo</strong><small>Regístrate en 1 minuto</small></span>
      <ArrowUpRight size={20} strokeWidth={2.2} />
    </a>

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

  /* ---------- Botón del sorteo ---------- */
  .raffle {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
    padding: 12px 16px 12px 12px;
    border-radius: 18px;
    color: var(--ink);
    text-decoration: none;
    background: #fff;
    box-shadow: inset 0 0 0 2px var(--mint), 0 14px 30px -22px rgba(1, 160, 104, 0.9);
    transition: transform 0.15s ease;
  }
  .raffle:hover { transform: translateY(-2px); }
  .raffle-ico {
    display: grid;
    place-items: center;
    flex: none;
    width: 42px;
    height: 42px;
    border-radius: 12px;
    font-size: 22px;
    background: rgba(1, 245, 158, 0.22);
  }
  .raffle-txt { flex: 1; display: flex; flex-direction: column; line-height: 1.2; }
  .raffle-txt strong { font-size: 16px; }
  .raffle-txt small { margin-top: 2px; font-size: 13px; color: var(--muted); }
  .raffle :global(svg) { color: var(--violet); }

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
    .wa-btn, .socials a, .list a, .play, .raffle { transition: none; }
  }
  @media (max-width: 340px) {
    .lk { padding-inline: 14px; }
    .logos { margin-inline: -14px; }
    .pass { padding: 24px 18px 20px; }
    .cut { margin-inline: -18px; }
    h1 { font-size: 26px; }
  }
</style>
