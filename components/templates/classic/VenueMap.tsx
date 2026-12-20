"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
// Leaflet's JS assumes this stylesheet is present (tile pane positioning,
// container overflow, control layout, etc). Without it tiles render
// scattered/unclipped instead of neatly filling the container.
import "leaflet/dist/leaflet.css";

export function VenueMap({
  lat,
  lng,
  label,
}: {
  lat: number;
  lng: number;
  label: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        scrollWheelZoom: false,
        zoomControl: true,
      }).setView([lat, lng], 16);

      // CARTO's basemaps.cartocdn.com now requires an API key we don't have
      // (tiles come back stamped "API KEY REQUIRED"). Esri's Light Gray
      // Canvas tiles are the keyless replacement, chosen over plain OSM
      // tiles because they're pale/grayscale by design, like CARTO's old
      // light_all style was - the gold tint in classic.css's
      // .leaflet-tile-pane filter was tuned against that pale palette, and
      // produces a harsh neon-inverted look on OSM's own busier, more
      // saturated default colors. Reference adds place/road labels back
      // on top, since Base alone is unlabeled terrain/landuse only.
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        { attribution: "Esri, HERE, Garmin, &copy; OpenStreetMap contributors", maxNativeZoom: 16, maxZoom: 19 },
      ).addTo(map);
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
        { maxNativeZoom: 16, maxZoom: 19 },
      ).addTo(map);

      const pinIcon = L.divIcon({
        className: "",
        html: '<div class="venue-pin"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 14],
      });

      L.marker([lat, lng], { icon: pinIcon })
        .addTo(map)
        .bindPopup(`<div class="venue-popup">${label}</div>`)
        .openPopup();

      mapRef.current = map;

      // Leaflet measures its container once at creation time and caches
      // that size. If the container is inside a modal, a just-expanded
      // section, or anything else that isn't fully laid out yet at that
      // instant, the cached size is wrong and tiles render for the wrong
      // bounds (scattered/cut-off tiles). Re-measure on the next frame,
      // and keep re-measuring whenever the container's actual size changes.
      requestAnimationFrame(() => map.invalidateSize());

      if (containerRef.current) {
        resizeObserver = new ResizeObserver(() => map.invalidateSize());
        resizeObserver.observe(containerRef.current);
      }
    });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [lat, lng, label]);

  // h-full/w-full so this fills its parent by default wherever it's used;
  // the Classic template's own CSS (.classic .venue-map { height: 360px })
  // is more specific and overrides this there, as intended.
  return <div ref={containerRef} className="venue-map h-full w-full" />;
}
