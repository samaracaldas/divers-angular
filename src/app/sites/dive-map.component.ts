import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import type * as Leaflet from 'leaflet';
import { DiveSite, LEVEL_LABELS } from '../content/content.models';

type LeafletModule = typeof Leaflet;

const BRAZIL_BOUNDS: Leaflet.LatLngBoundsExpression = [
  [-30, -58],
  [-2, -32],
];

/**
 * Mapa dos pontos de mergulho (Leaflet + OpenStreetMap).
 *
 * O Leaflet mexe em `window` assim que é importado, então ele só é carregado no navegador,
 * depois do primeiro render, num chunk separado. No prerender sai só o contêiner vazio.
 * O mapa é um complemento: a lista ao lado tem as mesmas informações para teclado e leitor de tela.
 */
@Component({
  selector: 'app-dive-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #container class="map" role="region" aria-label="Mapa dos pontos de mergulho"></div>
    @if (!ready()) {
      <p class="map__loading">Carregando o mapa…</p>
    }
  `,
  styleUrl: './dive-map.component.scss',
})
export class DiveMapComponent {
  readonly sites = input.required<readonly DiveSite[]>();
  readonly selectedId = model<string | null>(null);

  private readonly container = viewChild.required<ElementRef<HTMLElement>>('container');
  protected readonly ready = signal(false);

  private leaflet: LeafletModule | null = null;
  private map: Leaflet.Map | null = null;
  private layer: Leaflet.LayerGroup | null = null;
  private readonly markers = new Map<string, Leaflet.Marker>();

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(async () => {
      const mod = await import('leaflet');
      const L = ((mod as { default?: LeafletModule }).default ?? mod) as LeafletModule;
      if (destroyRef.destroyed) return;

      this.leaflet = L;
      this.map = L.map(this.container().nativeElement, {
        scrollWheelZoom: false,
        zoomSnap: 0.5,
      }).fitBounds(BRAZIL_BOUNDS);
      // Tiles padrão do OpenStreetMap (sem chave de API), escurecidos por CSS para o tema.
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(this.map);
      this.layer = L.layerGroup().addTo(this.map);
      this.ready.set(true);

      destroyRef.onDestroy(() => this.map?.remove());
    });

    // Redesenha os marcadores quando o filtro muda.
    effect(() => {
      const sites = this.sites();
      if (this.ready()) this.renderMarkers(sites);
    });

    // Destaca o ponto escolhido (no mapa ou na lista) e centraliza nele.
    effect(() => {
      const id = this.selectedId();
      if (!this.ready()) return;
      for (const [siteId, marker] of this.markers) {
        marker.getElement()?.classList.toggle('pin--selected', siteId === id);
      }
      const marker = id ? this.markers.get(id) : undefined;
      if (marker) this.map?.flyTo(marker.getLatLng(), Math.max(this.map.getZoom(), 7), { duration: 0.6 });
    });
  }

  private renderMarkers(sites: readonly DiveSite[]): void {
    const L = this.leaflet;
    if (!L || !this.layer) return;

    this.layer.clearLayers();
    this.markers.clear();
    for (const site of sites) {
      const marker = L.marker([site.coords[0], site.coords[1]], {
        title: site.name,
        alt: `${site.name}, nível ${LEVEL_LABELS[site.level].toLowerCase()}`,
        keyboard: true,
        icon: L.divIcon({
          className: `pin pin--${site.level}${site.id === this.selectedId() ? ' pin--selected' : ''}`,
          // O Leaflet posiciona o ícone com transform: o visual (e a escala do selecionado)
          // fica num elemento interno para não brigar com ele.
          html: '<span class="pin__dot"></span>',
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
      });
      // Com keyboard: true, o Leaflet já dispara "click" ao apertar Enter no marcador.
      marker.on('click', () => this.selectedId.set(site.id));
      marker.addTo(this.layer);
      this.markers.set(site.id, marker);
    }
  }
}
