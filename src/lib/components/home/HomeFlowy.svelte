<script lang="ts">
  import { onMount } from 'svelte';
  import { reveal } from '$lib/actions/reveal';

  // Ejemplo ilustrativo con la academia demo FlowDance (no son datos de un cliente real).
  // Solo muestra lo que Flowy hace hoy: consultar datos, registrar gastos y guiar en la plataforma.
  const chat = [
    { from: 'me', text: '¿Quién me debe este mes?' },
    { from: 'ai', text: 'Tienes 4 alumnos con pagos pendientes, S/ 620 en total. ¿Te muestro la lista?' },
    { from: 'me', text: '¿Quién no viene hace dos semanas?' },
    { from: 'ai', text: 'Kiara y Lucas. Los dos tienen su plan vigente: buen momento para escribirles.' },
    { from: 'me', text: 'Registra un gasto de S/ 150 por limpieza.' },
    { from: 'ai', text: 'Listo ✓ Gasto de S/ 150 en "Limpieza" registrado hoy.' }
  ];

  // Íconos de trazo (24px, stroke 2) para cada punto.
  const points = [
    { t: 'Pregunta y listo', d: 'Quién debe, quién no viene, cuánto cobraste hoy.', icon: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z' },
    { t: 'Te ayuda a operar', d: 'Registra gastos y te lleva a la pantalla que necesitas.', icon: 'M5 12.5l4.5 4.5L19 7.5' },
    { t: 'Conoce tu academia', d: 'Alumnos, planes y precios. Sin configurar nada.', icon: 'M4 6h16M4 12h16M4 18h10' }
  ];

  let chatEl: HTMLElement;
  let play = $state(false);

  onMount(() => {
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    play = true; // oculta los mensajes hasta que el chat entra en pantalla
    chatEl.classList.add('wait');
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        chatEl.classList.remove('wait');
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(chatEl);
    return () => io.disconnect();
  });
</script>

<!-- Flowy: la IA propia de FlowPass. Banda de marca (violeta) para que se distinga del resto. -->
<section id="flowy" class="flowy" aria-labelledby="flowy-title">
  <div class="wrap grid">
    <div class="copy" use:reveal>
      <h2 id="flowy-title" class="sec-title">Flowy, la IA que <span>conoce tu academia.</span></h2>
      <p class="lead">Pregúntale como a tu mano derecha. Te responde con los datos de tu negocio.</p>
      <ul>
        {#each points as p (p.t)}
          <li>
            <svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={p.icon} /></svg>
            <span><b>{p.t}</b>{p.d}</span>
          </li>
        {/each}
      </ul>
      <p class="note">Incluida en todos los planes · <span class="beta">Beta</span></p>
    </div>

    <div class="chat" class:play bind:this={chatEl} use:reveal={60}>
      <div class="chat-bar">
        <span class="avatar"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.4 4.6 2.4 6.9 7 7.5-4.6.6-6.6 2.9-7 7.5-.4-4.6-2.4-6.9-7-7.5 4.6-.6 6.6-2.9 7-7.5Z"/><path d="M19 15.5c.2 1.9 1 2.8 2.8 3-1.8.2-2.6 1.1-2.8 3-.2-1.9-1-2.8-2.8-3 1.8-.2 2.6-1.1 2.8-3Z"/></svg></span>
        <span><b>Flowy</b><small>Asistente de IA de tu academia</small></span>
      </div>
      <ol class="msgs" aria-label="Ejemplo de conversación con Flowy">
        {#each chat as m, i (i)}
          <li class={m.from} style={`--i:${i}`}>
            <span class="sr-only">{m.from === 'me' ? 'Tú:' : 'Flowy:'}</span>{m.text}
          </li>
        {/each}
      </ol>
      <p class="demo">Ejemplo con la academia demo FlowDance</p>
    </div>
  </div>
</section>

<style>
  .flowy {
    position: relative;
    margin-inline: -20px;
    padding-inline: 20px;
    color: #fff;
    background:
      radial-gradient(40% 60% at 85% 20%, rgba(1, 245, 158, 0.18), transparent 70%),
      radial-gradient(60% 80% at 10% 100%, rgba(139, 99, 255, 0.45), transparent 70%),
      linear-gradient(135deg, #1a0b4a 0%, #2b1380 55%, #1a0b4a 100%);
    overflow: hidden;
  }
  .grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 5fr); gap: 56px; align-items: center; }
  .copy .sec-title { color: #fff; margin-top: 0; }
  .copy .sec-title span { display: block; color: #01f59e; }
  .copy .lead { color: rgba(236, 230, 255, 0.82); margin-top: 16px; }
  ul { list-style: none; padding: 0; margin: 30px 0 0; display: grid; gap: 16px; }
  li { display: flex; gap: 14px; align-items: flex-start; }
  .ico {
    flex: none;
    box-sizing: content-box;
    padding: 9px;
    border-radius: 12px;
    background: rgba(1, 245, 158, 0.12);
    color: #01f59e;
  }
  li span { color: rgba(236, 230, 255, 0.78); font-size: 15px; line-height: 1.45; }
  li b { display: block; color: #fff; font-size: 16px; margin-bottom: 2px; }
  .note { margin-top: 26px; font-size: 13px; color: rgba(236, 230, 255, 0.7); }
  .beta { padding: 2px 8px; border-radius: 999px; border: 1px solid rgba(1, 245, 158, 0.5); color: #01f59e; font-weight: 600; }

  /* Ventana de chat */
  .chat {
    border-radius: 22px;
    background: #110a2e;
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 40px 80px -30px rgba(5, 2, 20, 0.85);
    padding: 18px;
  }
  .chat-bar { display: flex; align-items: center; gap: 12px; padding-bottom: 14px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
  .chat-bar b { display: block; font-size: 15px; }
  .chat-bar small { display: block; font-size: 12px; color: rgba(255, 255, 255, 0.6); }
  .avatar {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: linear-gradient(135deg, #01f59e, #8b63ff);
    color: #09090f;
  }
  .msgs { list-style: none; padding: 16px 0 4px; margin: 0; display: flex; flex-direction: column; gap: 10px; }
  .msgs li { max-width: 82%; padding: 10px 14px; border-radius: 16px; font-size: 14.5px; line-height: 1.4; }
  .msgs .me { align-self: flex-end; background: #01f59e; color: #04150e; border-bottom-right-radius: 4px; font-weight: 600; }
  .msgs .ai { align-self: flex-start; background: rgba(255, 255, 255, 0.1); color: #fff; border-bottom-left-radius: 4px; }
  .demo { margin: 10px 0 0; font-size: 11.5px; color: rgba(255, 255, 255, 0.45); text-align: center; }

  /* Los mensajes aparecen uno tras otro cuando el chat entra en pantalla */
  .chat.play .msgs li { animation: pop 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: calc(var(--i) * 0.7s + 0.2s); }
  .chat.play:global(.wait) .msgs li { animation: none; opacity: 0; }

  @keyframes pop { from { opacity: 0; transform: translateY(10px) scale(0.97); } to { opacity: 1; transform: none; } }

  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  @media (max-width: 900px) {
    .grid { grid-template-columns: 1fr; gap: 36px; }
  }
  @media (max-width: 560px) {
    .flowy { margin-inline: -16px; padding-inline: 16px; }
    ul { gap: 14px; margin-top: 22px; }
    li span { font-size: 14px; }
    .ico { padding: 8px; border-radius: 10px; }
    .chat { padding: 14px; border-radius: 18px; }
    .msgs li { font-size: 13.5px; max-width: 88%; }
    /* En celular, dos intercambios bastan: pregunta y acción. */
    .msgs li:nth-child(3), .msgs li:nth-child(4) { display: none; }
    .grid { gap: 28px; }
    .note { margin-top: 18px; }
  }
</style>
