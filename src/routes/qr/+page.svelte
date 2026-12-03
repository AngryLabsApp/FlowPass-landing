<script lang="ts">
  // Destino del QR impreso (roll-up, flyers, stickers). El QR nunca cambia:
  // si mañana queremos mandar a otro lugar, se cambia DESTINO aquí y listo,
  // sin reimprimir nada. Los utm permiten medir los escaneos en Google Analytics.
  import { onMount } from 'svelte';

  const DESTINO = '/links?utm_source=qr&utm_medium=impreso&utm_campaign=rollup';

  onMount(() => {
    window.location.replace(DESTINO);
  });
</script>

<svelte:head>
  <title>FlowPass</title>
  <meta name="robots" content="noindex" />
  <meta http-equiv="refresh" content={`0; url=${DESTINO}`} />
</svelte:head>

<div class="qr-page">
  <noscript><a href={DESTINO}>Abrir FlowPass</a></noscript>
</div>

<style>
  .qr-page { min-height: 100vh; background: #f6f3ff; }
</style>
