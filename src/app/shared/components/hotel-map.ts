import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, output, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { Hotel } from '../../core/models/hotel.model';
import { I18nService } from '../../core/services/i18n.service';

export interface MapPin { hotel: Hotel; label: string }

@Component({
  selector: 'app-hotel-map',
  host: { class: 'relative isolate z-0 block min-h-64 overflow-hidden rounded-2xl bg-slate-200', dir: 'ltr' },
  template: `<div #canvas class="absolute inset-0"></div>`,
})
export class HotelMap {
  readonly pins = input.required<MapPin[]>();
  readonly picked = output<Hotel>();
  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas');
  private readonly i18n = inject(I18nService);
  private map?: L.Map;
  private layer = L.layerGroup();

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.canvas().nativeElement;
      this.map = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView([24.7, 46.7], 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      }).addTo(this.map);
      this.layer.addTo(this.map);
      const observer = new ResizeObserver(() => { this.map?.invalidateSize(); this.fit(); });
      observer.observe(el);
      destroy.onDestroy(() => { observer.disconnect(); this.map?.remove(); });
      this.draw();
    });
    effect(() => { this.pins(); this.i18n.lang(); this.draw(); });
  }

  private draw() {
    if (!this.map) return;
    this.layer.clearLayers();
    for (const { hotel, label } of this.pins()) {
      const marker = L.marker([hotel.location.lat, hotel.location.lng], {
        title: this.i18n.pick(hotel.name), keyboard: true,
        icon: L.divIcon({ className: '', html: `<span class="hotel-pin">${label}</span>`, iconSize: undefined as unknown as L.PointExpression, iconAnchor: [0, 0] }),
      });
      marker.on('click', () => this.picked.emit(hotel));
      marker.addTo(this.layer);
    }
    this.fit();
  }

  private fit() {
    const pins = this.pins();
    if (!this.map || !pins.length) return;
    const bounds = L.latLngBounds(pins.map((p) => [p.hotel.location.lat, p.hotel.location.lng] as L.LatLngTuple));
    this.map.fitBounds(bounds, { paddingTopLeft: [64, 72], paddingBottomRight: [64, 32], maxZoom: 15 });
  }
}
