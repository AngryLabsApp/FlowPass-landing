// PWA — temporal hasta lanzar app nativa. Ver src/lib/pwa/README.md
//
// Estado compartido pa detección + handling del install prompt.
// Una sola instancia escucha eventos del browser; componentes leen state reactivo.

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

class PwaInstallState {
  deferred = $state<BIPEvent | null>(null);
  isStandalone = $state(false);
  isIOS = $state(false);
  /** Android: en vez de acceso directo se ofrece la app nativa de Play Store. */
  isAndroid = $state(false);
  /** iPhone/iPad (cualquier navegador): se ofrece la app nativa del App Store. */
  isAppleMobile = $state(false);

  private initialized = false;

  /** Hay app nativa para este celular (Play Store en Android, App Store en iPhone/iPad). */
  get hasNativeApp() {
    return this.isAndroid || this.isAppleMobile;
  }

  /** Hay algo que ofrecer: app nativa (Android / iPhone) o acceso directo (prompt del navegador). */
  get canOffer() {
    return this.hasNativeApp || (!this.isStandalone && (this.deferred !== null || this.isIOS));
  }

  init() {
    if (typeof window === 'undefined') return;
    if (this.initialized) return;
    this.initialized = true;

    this.isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      // @ts-expect-error iOS Safari
      window.navigator.standalone === true;

    this.isIOS =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !/crios|fxios/i.test(navigator.userAgent);

    this.isAndroid = /android/i.test(navigator.userAgent);

    this.isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferred = e as BIPEvent;
    });

    window.addEventListener('appinstalled', () => {
      this.deferred = null;
      this.isStandalone = true;
    });
  }

  async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferred) return 'unavailable';
    await this.deferred.prompt();
    const { outcome } = await this.deferred.userChoice;
    if (outcome === 'accepted') this.deferred = null;
    return outcome;
  }
}

export const pwaInstall = new PwaInstallState();
