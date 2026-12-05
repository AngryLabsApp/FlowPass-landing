<script lang="ts">
  // Formulario del sorteo en eventos (campeonatos, ferias). Se entra desde el botón de /links.
  // Pide lo mínimo para que se llene en menos de un minuto parado en la cancha:
  // datos del participante + datos de su academia (coach o dueño), que son posibles clientes.
  // Va a su propio webhook de n8n (PUBLIC_N8N_SORTEO_WEBHOOK) y a su propia tabla
  // (`sorteo_participantes`, ver docs/sql/sorteo-participantes.sql), no se mezcla con los leads.
  // Para un evento nuevo basta cambiar EVENTO, FECHAS y PREMIO.
  // Muchos participantes son menores (sub 15 / sub 17): el texto de aceptación incluye a su coach o papás.
  // Estática (no $env/dynamic): queda dentro del JS con hash del build. /_app/env.js se servía
  // con caché de 1 año y un navegador que ya lo tenía no veía la variable nueva.
  import { PUBLIC_N8N_SORTEO_WEBHOOK } from '$env/static/public';
  import { parsePhoneNumberFromString } from 'libphonenumber-js';
  import logo from '$lib/assets/icons/logo-icon.svg';
  import { siteConfig } from '$lib/config/site';
  import { ArrowLeft } from '@lucide/svelte';

  const EVENTO = 'Copa Domus 2026';
  const FECHAS = '5, 6 y 8 de diciembre';
  const PREMIO = 'unos audífonos Bluetooth'; // genérico: el premio se muestra en el stand

  let nombre = $state('');
  let apellido = $state('');
  let telefono = $state('');
  let academia = $state('');
  let coach = $state('');
  let coachTelefono = $state('');
  let acepta = $state(false);
  let empresa = $state(''); // trampa para bots: un humano no la ve
  let status = $state<'idle' | 'loading' | 'success' | 'error'>('idle');
  let errorMsg = $state('');
  let intentado = $state(false);

  // Celulares de Perú por defecto; si escriben +52... también vale.
  const tel = (v: string) => {
    const p = parsePhoneNumberFromString(v.trim(), 'PE');
    return p && p.isValid() ? p : null;
  };
  const telOk = $derived(tel(telefono));
  const coachTelOk = $derived(tel(coachTelefono));
  const lleno = (v: string) => v.trim().length > 0;
  const valid = $derived(
    lleno(nombre) && lleno(apellido) && !!telOk && lleno(academia) && lleno(coach) && !!coachTelOk && acepta
  );

  async function enviar(e: SubmitEvent) {
    e.preventDefault();
    intentado = true;
    if (!valid || status === 'loading') return;
    if (empresa) {
      status = 'success';
      return;
    }
    status = 'loading';
    errorMsg = '';
    try {
      const webhook = PUBLIC_N8N_SORTEO_WEBHOOK;
      if (!webhook) throw new Error('El sorteo no está disponible en este momento.');
      const res = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evento: EVENTO,
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          telefono: telOk!.format('E.164'),
          academia: academia.trim(),
          coach_nombre: coach.trim(),
          coach_telefono: coachTelOk!.format('E.164'),
          acepta_terminos: true,
          utm_source: new URLSearchParams(location.search).get('utm_source') ?? '',
          created_at: new Date().toISOString()
        })
      });
      if (!res.ok) throw new Error(`No pudimos registrarte (código ${res.status}). Intenta de nuevo.`);
      status = 'success';
    } catch (err) {
      status = 'error';
      errorMsg = err instanceof Error ? err.message : 'No pudimos registrarte. Intenta de nuevo.';
    }
  }

  function otro() {
    nombre = apellido = telefono = '';
    acepta = false;
    intentado = false;
    status = 'idle';
  }
</script>

<svelte:head>
  <title>Sorteo FlowPass · {EVENTO}</title>
  <meta name="description" content={`Participa en el sorteo de FlowPass en el ${EVENTO}.`} />
  <meta name="robots" content="noindex,nofollow" />
  <meta name="theme-color" content="#f5f3ff" />
</svelte:head>

<div class="sr">
  <main class="col">
    <a class="back" href="/links"><ArrowLeft size={16} strokeWidth={2.4} /> Volver</a>

    <section class="pass" aria-labelledby="title">
      <div class="top">
        <img class="pass-logo" src={logo} alt="FlowPass" width="1042" height="332" />
        <span class="tag">🏐 Sorteo</span>
      </div>
      <h1 id="title">{status === 'success' ? '¡Felicitaciones, ya estás participando!' : 'Participa en el sorteo'}</h1>
      <p class="pass-sub">
        {#if status === 'success'}
          Mucha suerte, {nombre.trim() || 'campeón'}. Si ganas te escribimos al WhatsApp.
        {:else}
          Gana {PREMIO}. Llénalo en 1 minuto.
        {/if}
      </p>
      <div class="cut" aria-hidden="true"></div>
      <p class="ticket">{EVENTO} · {FECHAS}</p>
    </section>

    {#if status === 'success'}
      <div class="done">
        <!-- Resumen: lo que quedó registrado, para que el equipo del stand lo vea en la pantalla -->
        <dl class="card summary">
          <div><dt>Participante</dt><dd>{nombre.trim()} {apellido.trim()}</dd></div>
          <div><dt>Celular</dt><dd>{telOk?.formatInternational() ?? telefono}</dd></div>
          <div><dt>Academia</dt><dd>{academia.trim()}</dd></div>
          <div><dt>Coach o dueño</dt><dd>{coach.trim()}</dd></div>
          <div><dt>Celular del coach</dt><dd>{coachTelOk?.formatInternational() ?? coachTelefono}</dd></div>
        </dl>
        <button type="button" class="btn ghost" onclick={otro}>Registrar a otro jugador</button>
        <a class="link" href="/links">Conoce FlowPass</a>
      </div>
    {:else}
      <form class="card" onsubmit={enviar} novalidate>
        <fieldset>
          <legend>Tus datos</legend>
          <div class="row">
            <label>
              <span>Nombre</span>
              <input bind:value={nombre} autocomplete="given-name" class:bad={intentado && !lleno(nombre)} />
            </label>
            <label>
              <span>Apellido</span>
              <input bind:value={apellido} autocomplete="family-name" class:bad={intentado && !lleno(apellido)} />
            </label>
          </div>
          <label>
            <span>Celular</span>
            <input
              bind:value={telefono}
              type="tel"
              inputmode="tel"
              autocomplete="tel"
              placeholder="987 654 321"
              class:bad={intentado && !telOk}
            />
            {#if intentado && !telOk}<small>Revisa el número</small>{/if}
          </label>
        </fieldset>

        <fieldset>
          <legend>Tu academia</legend>
          <label>
            <span>Nombre de la academia</span>
            <input bind:value={academia} autocomplete="organization" class:bad={intentado && !lleno(academia)} />
          </label>
          <label>
            <span>Coach o dueño</span>
            <input bind:value={coach} class:bad={intentado && !lleno(coach)} />
          </label>
          <label>
            <span>Celular del coach o dueño</span>
            <input
              bind:value={coachTelefono}
              type="tel"
              inputmode="tel"
              placeholder="987 654 321"
              class:bad={intentado && !coachTelOk}
            />
            {#if intentado && !coachTelOk}<small>Revisa el número</small>{/if}
          </label>
        </fieldset>

        <input class="hp" bind:value={empresa} tabindex="-1" autocomplete="off" aria-hidden="true" />

        <label class="check" class:bad={intentado && !acepta}>
          <input type="checkbox" bind:checked={acepta} />
          <span>
            Acepto que FlowPass use estos datos para el sorteo y para contactarnos. Si soy menor de edad, tengo permiso de mi coach o mis papás.
            <a href="/privacidad" target="_blank" rel="noopener">Privacidad</a>
          </span>
        </label>

        {#if status === 'error'}<p class="err" role="alert">{errorMsg}</p>{/if}

        <button class="btn" type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Enviando…' : 'Participar'}
        </button>
      </form>
    {/if}

    <a class="domain" href={siteConfig.url}>flow-pass.com</a>
  </main>
</div>

<style>
  .sr {
    --ground: #f5f3ff;
    --ink: #16123a;
    --muted: #6b6790;
    --violet: #531dd8;
    --blue: #3168f4;
    --mint: #01f59e;
    --line: rgba(22, 18, 58, 0.12);
    min-height: 100vh;
    min-height: 100dvh;
    padding: 24px 20px 40px;
    color: var(--ink);
    background: var(--ground);
    font-family: 'OktahNeue', 'Inter', system-ui, sans-serif;
  }
  .col { max-width: 420px; margin: 0 auto; display: flex; flex-direction: column; }

  .back {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 12px -4px;
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    color: var(--ink);
    text-decoration: none;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .back:hover { color: var(--violet); background: rgba(83, 29, 216, 0.08); }

  /* Mismo "pase" que /links */
  .pass {
    position: relative;
    padding: 16px 18px 12px;
    border-radius: 20px;
    color: #fff;
    background:
      radial-gradient(120% 80% at 100% 0%, rgba(1, 245, 158, 0.28), transparent 55%),
      linear-gradient(155deg, var(--violet) 0%, #4128e0 45%, var(--blue) 100%);
    box-shadow: 0 26px 46px -28px rgba(83, 29, 216, 0.75);
  }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .pass-logo { width: 84px; height: auto; filter: brightness(0) invert(1); }
  .tag {
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    color: #06231a;
    background: var(--mint);
  }
  h1 {
    margin: 12px 0 0;
    font-family: 'Epoch', 'Syne', system-ui, sans-serif;
    font-size: clamp(22px, 6.2vw, 26px);
    line-height: 1.05;
    letter-spacing: -0.02em;
  }
  .pass-sub { margin: 4px 0 0; font-size: 14px; line-height: 1.45; color: rgba(255, 255, 255, 0.8); }
  .cut { position: relative; margin: 12px -18px 10px; border-top: 2px dashed rgba(255, 255, 255, 0.28); }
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
  .ticket { margin: 0; font-size: 11px; letter-spacing: 0.06em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-transform: uppercase; color: rgba(255, 255, 255, 0.6); }

  /* Formulario */
  .card {
    margin-top: 12px;
    padding: 18px 16px;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 14px 34px -26px rgba(22, 18, 58, 0.5);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  fieldset { margin: 0; padding: 0; border: 0; display: flex; flex-direction: column; gap: 10px; }
  legend { margin-bottom: 8px; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--violet); }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; font-weight: 600; }
  input:not([type='checkbox']) {
    min-height: 40px;
    padding: 0 12px;
    border: 1.5px solid var(--line);
    border-radius: 10px;
    font: inherit;
    font-size: 16px; /* 16px evita el zoom automático en iPhone */
    font-weight: 500;
    color: var(--ink);
    background: #fbfaff;
    width: 100%;
    box-sizing: border-box;
  }
  input:focus { outline: none; border-color: var(--violet); background: #fff; }
  input.bad { border-color: #e0475b; }
  small { font-size: 12px; font-weight: 500; color: #e0475b; }
  .hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }

  .check { flex-direction: row; align-items: flex-start; gap: 10px; font-weight: 500; font-size: 13px; line-height: 1.4; color: var(--muted); }
  /* Casilla propia: la global del sitio la pintaba como un cuadro gris relleno */
  .check input {
    appearance: none;
    -webkit-appearance: none;
    flex: none;
    width: 22px;
    height: 22px;
    margin: 0;
    border: 2px solid rgba(83, 29, 216, 0.45);
    border-radius: 7px;
    background: #fff center / 14px no-repeat;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }
  .check input:checked {
    border-color: var(--violet);
    background-color: var(--violet);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='white' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3.5 8.5l3 3 6-7'/%3E%3C/svg%3E");
  }
  .check input:focus-visible { outline: 3px solid var(--mint); outline-offset: 2px; }
  .check.bad input { border-color: #e0475b; }
  .check { cursor: pointer; }
  .check.bad span { color: #e0475b; }
  .check a { color: var(--violet); }

  .err { margin: 0; font-size: 13.5px; color: #e0475b; }
  .btn {
    min-height: 42px;
    border: 0;
    border-radius: 999px;
    font: inherit;
    font-size: 14px;
    font-weight: 800;
    color: #06231a;
    background: var(--mint);
    cursor: pointer;
    transition: transform 0.15s ease;
  }
  .btn:hover:not(:disabled) { transform: translateY(-2px); }
  .btn:disabled { opacity: 0.6; cursor: wait; }
  .btn.ghost { min-height: 36px; font-size: 13px; font-weight: 700; color: var(--ink); background: #fff; box-shadow: inset 0 0 0 1.5px var(--line); }

  .summary { margin: 0; gap: 0; padding: 6px 16px; }
  .summary div { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .summary div:last-child { border-bottom: 0; }
  .summary dt { font-size: 13px; color: var(--muted); }
  .summary dd { margin: 0; font-size: 14px; font-weight: 700; text-align: right; overflow-wrap: anywhere; }
  .done { margin-top: 16px; display: flex; flex-direction: column; align-items: stretch; gap: 14px; }
  .link { align-self: center; font-size: 15px; font-weight: 600; color: var(--violet); }
  .domain {
    margin-top: 28px;
    align-self: center;
    font-family: 'Epoch', 'Syne', system-ui, sans-serif;
    font-size: 16px;
    color: var(--violet);
    text-decoration: none;
  }
  .btn:focus-visible, a:focus-visible { outline: 3px solid var(--mint); outline-offset: 3px; }
  @media (max-width: 340px) {
    .sr { padding-inline: 14px; }
    .row { grid-template-columns: 1fr; }
  }
  @media (prefers-reduced-motion: reduce) { .btn, .check input { transition: none; } }
</style>
