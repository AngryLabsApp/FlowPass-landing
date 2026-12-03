<script lang="ts">
  // Página tipo "linktree" de FlowPass: destino del QR del roll-up (vía /qr), de la bio
  // de Instagram y de cualquier material impreso. Va sin Navbar ni popups (ver +layout.svelte).
  // Usa el mismo lenguaje del hero de la home: tarjeta grafito + verde neón + titular en dos tonos.
  import logo from '$lib/assets/icons/logo-icon.svg';
  import LogoMarquee from '$lib/components/home/LogoMarquee.svelte';
  import { siteConfig } from '$lib/config/site';
  import { Calendar, Sparkles, Tag, ArrowUpRight, Play } from '@lucide/svelte';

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
    { href: '/', label: 'Conoce la web', icon: Sparkles },
    { href: '/agenda', label: 'Agenda una videollamada', icon: Calendar },
    { href: '/#precios', label: 'Planes y precios', icon: Tag }
  ];

  const socials = [
    { href: siteConfig.social.instagram, label: 'Instagram', handle: '@flowpass.app', path: 'M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.9a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8zm0 8.1a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.1-9.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z' },
    { href: siteConfig.social.facebook, label: 'Facebook', handle: 'flowpassapp', path: 'M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z' },
    { href: siteConfig.social.tiktok, label: 'TikTok', handle: '@flowpass.app', path: 'M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2-2.8V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a7.9 7.9 0 0 0 4.6 1.5V6.8a4.6 4.6 0 0 1-4.6-4.8z' }
  ];
</script>

<svelte:head>
  <title>FlowPass · Tú enfócate en tu negocio</title>
  <meta
    name="description"
    content="Agenda tu demo gratis de FlowPass por WhatsApp (Perú y México). Alumnos, pagos y asistencias de tu academia en un solo lugar."
  />
  <meta name="robots" content="noindex,follow" />
  <meta name="theme-color" content="#09090f" />
  <link rel="canonical" href={`${siteConfig.url}/links`} />
</svelte:head>

<div class="lk">
  <div class="wrap">
    <!-- Tarjeta grafito: misma voz y colores que el hero de la home -->
    <section class="hero">
      <div class="hero-glow" aria-hidden="true"></div>
      <img class="logo" src={logo} alt="FlowPass" width="1042" height="332" />
      <h1>Tú enfócate en tu negocio. <span>Nosotros, en la operación.</span></h1>

      <p class="wa-title">Agenda tu demo gratis</p>
      <div class="wa">
        {#each wa as w}
          <a class="wa-btn" href={w.href} target="_blank" rel="noopener">
            <img class="flag" src={w.flag} alt="" width="20" height="14" />
            <span class="wa-txt">WhatsApp {w.country}</span>
          </a>
        {/each}
      </div>
    </section>

    <nav class="socials" aria-label="Redes sociales de FlowPass">
      {#each socials as s}
        <a href={s.href} target="_blank" rel="noopener" aria-label={`${s.label} ${s.handle}`}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>
        </a>
      {/each}
    </nav>

    <div class="logos"><LogoMarquee compact title="+50 academias ya usan FlowPass" /></div>

    <section class="video" aria-labelledby="video-title">
      <p id="video-title" class="video-title"><Play size={14} strokeWidth={2.6} /> Mira cómo funciona</p>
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
            <img src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`} alt="" width="480" height="360" loading="lazy" onerror={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = "hidden")} />
            <span class="play"><Play size={26} fill="currentColor" strokeWidth={0} /></span>
          </button>
        {/if}
      </div>
    </section>

    <nav class="list" aria-label="Enlaces de FlowPass">
      {#each links as l}
        <a
          class="item"
          href={l.href}
        >
          <span class="ico"><l.icon size={19} strokeWidth={2.1} /></span>
          <span class="txt"><b>{l.label}</b></span>
          <ArrowUpRight size={16} class="arrow" />
        </a>
      {/each}
    </nav>

    <footer>
      <a class="domain" href="/">flow-pass.com</a>
    </footer>
  </div>
</div>

<style>
  .lk {
    min-height: 100vh;
    min-height: 100dvh;
    padding: 16px 16px 44px;
    color: #09090f;
    font-family: 'OktahNeue', 'Inter', system-ui, sans-serif;
    background:
      radial-gradient(60% 40% at 100% 100%, rgba(83, 29, 216, 0.1), transparent 70%),
      radial-gradient(50% 35% at 0% 60%, rgba(1, 245, 158, 0.12), transparent 70%),
      #fbfbf8;
  }
  .wrap { max-width: 480px; margin: 0 auto; }

  /* ---------- Hero grafito ---------- */
  .hero {
    position: relative;
    overflow: hidden;
    padding: 26px 18px 20px;
    border-radius: 28px;
    color: #fff;
    background: #09090f;
    box-shadow: 0 30px 70px -36px rgba(9, 9, 15, 0.7);
  }
  .hero-glow {
    position: absolute;
    inset: -40% -30% auto auto;
    width: 340px;
    height: 340px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(83, 29, 216, 0.55), transparent 65%);
    pointer-events: none;
  }
  .hero > :not(.hero-glow) { position: relative; }
  .logo { display: block; width: 132px; height: auto; }
  h1 {
    margin: 24px 0 0;
    font-family: 'Epoch', 'Syne', system-ui, sans-serif;
    font-size: clamp(26px, 7.4vw, 34px);
    line-height: 1.04;
    letter-spacing: -0.02em;
  }
  h1 span { display: block; color: #01f59e; }

  .wa-title { margin: 24px 0 10px; font-size: 13px; font-weight: 600; color: rgba(255, 255, 255, 0.85); }
  .wa { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .wa-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 46px;
    padding: 0 10px;
    border-radius: 999px;
    color: #04150e;
    text-decoration: none;
    background: #01f59e;
    transition: transform 0.15s ease, box-shadow 0.2s ease;
  }
  .wa-btn:nth-child(2) { color: #09090f; background: #fff; }
  .wa-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 30px -8px rgba(1, 245, 158, 0.6); }
  .flag { flex: none; border-radius: 3px; object-fit: cover; }
  .wa-txt { font-size: clamp(12.5px, 3.5vw, 14px); font-weight: 700; white-space: nowrap; }


  /* ---------- Logos de clientes (prueba social sutil) ---------- */
  .logos :global(.marquee) { margin-top: 28px; gap: 12px; }
  .logos :global(.mq-title) { text-align: center; font-size: 10.5px; }

  /* ---------- Video ---------- */
  .video { margin-top: 32px; padding: 14px; border-radius: 24px; background: #09090f; }
  .video-title {
    margin: 2px 4px 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'Epoch', 'Syne', system-ui, sans-serif;
    font-size: 18px;
    color: #fff;
  }
  .video-title :global(svg) { color: #01f59e; }
  .player { position: relative; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; background: #13131a; }
  .player iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .poster { position: absolute; inset: 0; padding: 0; border: 0; cursor: pointer; background: none; }
  .poster img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .poster::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 40%, rgba(9, 9, 15, 0.55)); }
  .play {
    position: absolute;
    z-index: 1;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    padding-left: 4px;
    border-radius: 50%;
    color: #04150e;
    background: #01f59e;
    box-shadow: 0 0 0 10px rgba(1, 245, 158, 0.22);
    transition: transform 0.15s ease;
  }
  .poster:hover .play { transform: scale(1.06); }

  /* ---------- Lista de enlaces ---------- */
  .list { margin-top: 32px; display: grid; gap: 10px; }
  .item {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 14px;
    border-radius: 16px;
    color: inherit;
    text-decoration: none;
    background: #fff;
    border: 1px solid rgba(9, 9, 15, 0.07);
    transition: transform 0.15s ease, border-color 0.15s ease;
  }
  .item:hover { transform: translateY(-1px); border-color: #01f59e; }
  .ico {
    flex: none;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    color: #00865a;
    background: rgba(1, 245, 158, 0.16);
  }
  .txt { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .txt b { font-size: 14.5px; font-weight: 600; }
  .item :global(.arrow) { flex: none; color: rgba(9, 9, 15, 0.35); }

  footer { margin-top: 36px; text-align: center; }
  .socials { margin-top: 28px; display: flex; justify-content: center; gap: 14px; }
  .socials a {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    color: #09090f;
    background: #fff;
    border: 1px solid rgba(9, 9, 15, 0.08);
    box-shadow: 0 6px 16px -10px rgba(9, 9, 15, 0.35);
    transition: color 0.15s ease, transform 0.15s ease, border-color 0.15s ease;
  }
  .socials a:hover { color: #531dd8; border-color: #01f59e; transform: translateY(-2px); }
  .domain {
    display: inline-block;
    margin-top: 0;
    font-family: 'Epoch', 'Syne', system-ui, sans-serif;
    font-size: 20px;
    color: #09090f;
    text-decoration: none;
  }

  @media (min-width: 720px) {
    .lk { padding-top: 48px; }
  }
</style>
