<!-- Badge "Descárgalo en el App Store" (app de la academia). Footer y portada en celular. Mismo estilo que PlayBadge. -->
<script lang="ts">
  import AppleIcon from '$lib/components/AppleIcon.svelte';
  import { siteConfig } from '$lib/config/site';
  import { trackAppStoreClick } from '$lib/tracking/track';

  let { source, class: cls = '', small = false }: { source: string; class?: string; small?: boolean } = $props();
</script>

<a
  class="store-badge {cls}"
  class:small
  href={siteConfig.appStore}
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Descarga la app de FlowPass en el App Store"
  onclick={() => trackAppStoreClick(source)}
>
  <AppleIcon size={small ? 19 : 24} />
  <span class="store-text">
    <span class="store-small">Descárgalo en el</span>
    <span class="store-big">App Store</span>
  </span>
</a>

<style>
  .store-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 48px;
    padding: 0.4rem 1rem 0.4rem 0.75rem;
    border-radius: 10px;
    background: #000;
    border: 1px solid rgba(255,255,255,0.35);
    color: #fff;
    text-decoration: none;
    transition: border-color 0.2s, transform 0.2s;
  }
  .store-badge:hover { border-color: #01f59e; transform: translateY(-2px); }
  .store-badge:focus-visible { outline: 2px solid #01f59e; outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { .store-badge:hover { transform: none; } }
  .store-text { display: flex; flex-direction: column; line-height: 1.1; }
  .store-small { font-size: 0.625rem; letter-spacing: 0.04em; text-transform: uppercase; color: rgba(255,255,255,0.75); }
  .store-big { font-size: 1.05rem; font-weight: 600; letter-spacing: -0.01em; }
  /* Portada en celular: un poco más chico. */
  .small { min-height: 40px; gap: 0.5rem; padding: 0.3rem 0.8rem 0.3rem 0.6rem; border-radius: 9px; }
  .small .store-small { font-size: 0.55rem; }
  .small .store-big { font-size: 0.9rem; }
</style>
