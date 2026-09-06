"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { OpenDossierLink } from "@/components/OpenDossierLink";
import { COUNTRY_LABELS } from "@/lib/country";
import type { MonitorCasePin } from "@/lib/geo";
import { MonitorMapOverlay } from "@/components/MonitorMapOverlay";
import { getLeaflet, getLeafletWithCluster } from "@/lib/leafletClient";
import { filterVisiblePins, pinInBbox, pinInTimeline, pinMatchesCrimeFilter, pinPassesProvenance } from "@/lib/monitorMapFilters";
import type { CountryMonitorStat } from "@/lib/monitor";
import {
  COUNTRY_BOUNDS,
  COUNTRY_ISO3,
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  ISO3_TO_COUNTRY,
  MAP_TILE_ATTRIBUTION,
  MAP_TILE_URL,
  MAX_MAP_ZOOM,
  MIN_MAP_ZOOM,
  WORLD_GEOJSON_FALLBACK,
  WORLD_GEOJSON_LOCAL,
} from "@/lib/mapConstants";
import type {
  ChoroplethMetric,
  MonitorGhostPin,
  MonitorMapViewState,
  MonitorNewsPin,
  RegionPreset,
} from "@/lib/monitorMapTypes";
import { choroplethFillOpacity, choroplethValue } from "@/lib/monitorMapTypes";
import {
  CRIME_CATEGORY_FILTER_ORDER,
  escapeHtml,
  markerCategoryClass,
  markerClassesForPin,
  markerShapeClass,
} from "@/lib/monitorMapUtils";
import type { CountryCode } from "@/lib/types";
import { CRIME_CATEGORY_LABELS, type CrimeCategory } from "@/lib/types";
import type { GeoJSON as GeoJSONType, FeatureGroup, Layer, LayerGroup, Map as LeafletMap, Path } from "leaflet";

type Props = {
  pins: MonitorCasePin[];
  ghostPins?: MonitorGhostPin[];
  newsPins?: MonitorNewsPin[];
  countryStats?: CountryMonitorStat[];
  pinIndex?: Record<string, { lat: number; lng: number; slug: string }>;
  selectedCountry?: CountryCode | "";
  selectedCaseId?: string;
  compareCaseId?: string;
  hoveredCaseId?: string;
  view: MonitorMapViewState;
  onSelectCountry?: (code: CountryCode | "") => void;
  onSelectCase?: (id: string) => void;
  onHoverCase?: (id: string) => void;
  onRegionPreset?: (preset: RegionPreset) => void;
  onBboxChange?: (bbox: MonitorMapViewState["bboxFilter"]) => void;
  regionFlyRequest?: RegionPreset | null;
  isDrawingBbox?: boolean;
  isFullscreen?: boolean;
  cardRef?: RefObject<HTMLDivElement | null>;
  onClearMapFilters?: () => void;
};

function featureIso3(feature: GeoJSON.Feature | undefined): string | undefined {
  if (!feature || feature.type !== "Feature") return undefined;
  const id = feature.id;
  return typeof id === "string" ? id : undefined;
}

function layerFeature(layer: Layer): GeoJSON.Feature | undefined {
  return (layer as Layer & { feature?: GeoJSON.Feature }).feature;
}

function markerIconSize(active: boolean, hovered: boolean): [number, number] {
  if (active) return [34, 34];
  if (hovered) return [28, 28];
  return [20, 20];
}

function markerHtml(
  pin: MonitorCasePin,
  active: boolean,
  hovered: boolean,
  provenanceDimmed: boolean,
): string {
  const classes = markerClassesForPin(pin, {
    active,
    hovered,
    dimmed: provenanceDimmed,
  });
  if (!active && !hovered) {
    return `<span class="${classes}"></span>`;
  }
  const ringClass = active ? "monitor-marker-ring" : "monitor-marker-ring is-hover";
  return `<span class="monitor-marker-wrap${active ? " is-selected" : " is-hovered"}"><span class="${ringClass}" aria-hidden="true"></span><span class="${classes}"></span></span>`;
}

function newsMarkerHtml(): string {
  return `<span class="monitor-news-marker">◆</span>`;
}

function ghostMarkerHtml(): string {
  return `<span class="monitor-ghost-marker">?</span>`;
}

async function fetchCountryGeoJson(): Promise<GeoJSON.FeatureCollection> {
  for (const url of [WORLD_GEOJSON_LOCAL, WORLD_GEOJSON_FALLBACK]) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      return (await res.json()) as GeoJSON.FeatureCollection;
    } catch {
      /* try next */
    }
  }
  throw new Error("Country boundaries unavailable");
}

export function CaseWorldMap({
  pins,
  ghostPins = [],
  newsPins = [],
  countryStats = [],
  pinIndex = {},
  selectedCountry = "",
  selectedCaseId = "",
  compareCaseId = "",
  hoveredCaseId = "",
  view,
  onSelectCountry,
  onSelectCase,
  onHoverCase,
  regionFlyRequest,
  isDrawingBbox = false,
  isFullscreen = false,
  onBboxChange,
  onClearMapFilters,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const clusterRef = useRef<FeatureGroup | null>(null);
  const newsLayerRef = useRef<LayerGroup | null>(null);
  const ghostLayerRef = useRef<LayerGroup | null>(null);
  const heatLayerRef = useRef<Layer | null>(null);
  const arcsLayerRef = useRef<LayerGroup | null>(null);
  const bboxLayerRef = useRef<Layer | null>(null);
  const highlightRef = useRef<Layer | null>(null);
  const geoJsonRef = useRef<GeoJSONType | null>(null);
  const caseMarkersRef = useRef<Map<string, import("leaflet").Marker>>(new Map());
  const markerPinRef = useRef<Map<string, MonitorCasePin>>(new Map());
  const drawStartRef = useRef<{ lat: number; lng: number } | null>(null);
  const drawRectRef = useRef<Layer | null>(null);
  const onSelectCountryRef = useRef(onSelectCountry);
  const onSelectCaseRef = useRef(onSelectCase);
  const onHoverCaseRef = useRef(onHoverCase);
  const onBboxChangeRef = useRef(onBboxChange);
  const selectedCountryRef = useRef(selectedCountry);
  const prevSelectedCountryRef = useRef<CountryCode | "">(selectedCountry);
  const [ready, setReady] = useState(false);
  const [hint, setHint] = useState("Loading map…");
  const [legendOpen, setLegendOpen] = useState(false);

  useEffect(() => {
    setLegendOpen(!window.matchMedia("(max-width: 1023px)").matches);
  }, []);

  const filteredPins = filterVisiblePins(pins, view);
  const contextualPins = pins.filter(
    (p) =>
      pinPassesProvenance(p, view.provenanceFilter) &&
      pinInTimeline(p, view.timelineMinYear, view.timelineMaxYear) &&
      pinInBbox(p, view.bboxFilter),
  );
  const crimeFilterActive = view.crimeCategoryFilter.length > 0;
  const unsolvedVisible = filteredPins.filter((p) => p.status === "unsolved").length;
  const filteredOutCount = pins.length - filteredPins.length;

  useEffect(() => {
    onSelectCountryRef.current = onSelectCountry;
    onSelectCaseRef.current = onSelectCase;
    onHoverCaseRef.current = onHoverCase;
    onBboxChangeRef.current = onBboxChange;
    selectedCountryRef.current = selectedCountry;
  }, [onSelectCountry, onSelectCase, onHoverCase, onBboxChange, selectedCountry]);

  const statsByCode = useMemoMap(countryStats);
  const choroplethMax = Math.max(
    1,
    ...countryStats.map((s) => choroplethValue(s, view.choroplethMetric)),
  );

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    (async () => {
      try {
        const L = await getLeafletWithCluster();
        await import("leaflet.heat");

        if (cancelled || !containerRef.current) return;

        const el = containerRef.current;
        const stamped = el as HTMLDivElement & { _leaflet_id?: number };
        if (stamped._leaflet_id) delete stamped._leaflet_id;

        const isTouch =
          typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

        const map = L.map(el, {
          center: DEFAULT_MAP_CENTER,
          zoom: DEFAULT_MAP_ZOOM,
          minZoom: MIN_MAP_ZOOM,
          maxZoom: MAX_MAP_ZOOM,
          worldCopyJump: true,
          scrollWheelZoom: !isTouch,
          zoomControl: true,
        });

        L.tileLayer(MAP_TILE_URL, {
          attribution: MAP_TILE_ATTRIBUTION,
          maxZoom: MAX_MAP_ZOOM,
        }).addTo(map);

        const cluster = L.markerClusterGroup({
          showCoverageOnHover: false,
          maxClusterRadius: 52,
          spiderfyOnMaxZoom: true,
          disableClusteringAtZoom: 8,
          iconCreateFunction: (group) => {
            const count = group.getChildCount();
            const hasUnsolved = group
              .getAllChildMarkers()
              .some((m) => (m.options as { unsolved?: boolean }).unsolved);
            const tier = count < 10 ? "is-sm" : count < 25 ? "is-md" : "is-lg";
            const size = count < 10 ? 34 : count < 25 ? 42 : 52;
            return L.divIcon({
              html: `<span class="monitor-cluster ${tier}${hasUnsolved ? " has-unsolved" : ""}">${count}</span>`,
              className: "monitor-cluster-icon",
              iconSize: [size, size],
            });
          },
        });
        cluster.addTo(map);
        clusterRef.current = cluster;

        const newsLayer = L.layerGroup().addTo(map);
        newsLayerRef.current = newsLayer;

        const ghostLayer = L.layerGroup().addTo(map);
        ghostLayerRef.current = ghostLayer;

        const arcsLayer = L.layerGroup().addTo(map);
        arcsLayerRef.current = arcsLayer;

        map.on("popupopen", (ev) => {
          const root = ev.popup.getElement();
          if (!root) return;
          L.DomEvent.disableClickPropagation(root);
          L.DomEvent.disableScrollPropagation(root);
          const stop = (e: Event) => L.DomEvent.stopPropagation(e);
          root.addEventListener("mousedown", stop);
          root.addEventListener("pointerdown", stop);
          root.querySelectorAll("a[href^='/cases/']").forEach((anchor) => {
            const el = anchor as HTMLAnchorElement;
            if (el.dataset.dossierBound) return;
            el.dataset.dossierBound = "1";
            el.addEventListener("mousedown", stop);
            el.addEventListener("pointerdown", stop);
            el.addEventListener("click", (e) => {
              L.DomEvent.stopPropagation(e);
              e.preventDefault();
              const href = el.getAttribute("href");
              if (href) window.location.assign(href);
            });
          });
        });

        mapRef.current = map;
        setReady(true);
        setHint(
          isTouch
            ? "Pinch to zoom · Tap markers and clusters"
            : "Drag to pan · Scroll to zoom · Draw area filter in controls",
        );

        requestAnimationFrame(() => map.invalidateSize());

        try {
          const data = await fetchCountryGeoJson();
          if (cancelled || !mapRef.current) return;

          const layer = L.geoJSON(data, {
            style: (feature?: GeoJSON.Feature) => {
              const iso3 = featureIso3(feature);
              const code = iso3 ? ISO3_TO_COUNTRY[iso3] : undefined;
              const active = selectedCountry && code === selectedCountry;
              const stat = code ? statsByCode.get(code) : undefined;
              const val = view.choroplethEnabled
                ? choroplethValue(stat, view.choroplethMetric)
                : 0;
              const fillOpacity = view.choroplethEnabled
                ? choroplethFillOpacity(val, choroplethMax)
                : active
                  ? 0.12
                  : 0.03;
              return {
                color: active ? "var(--accent)" : "var(--line-strong)",
                weight: active ? 2 : 0.6,
                fillColor: view.choroplethEnabled && val > 0 ? "var(--accent)" : "var(--line)",
                fillOpacity,
              };
            },
            onEachFeature: (feature: GeoJSON.Feature, featureLayer: Layer) => {
              const iso3 = featureIso3(feature);
              const code = iso3 ? ISO3_TO_COUNTRY[iso3] : undefined;
              if (!code) return;
              const stat = statsByCode.get(code);
              const label = stat
                ? `${COUNTRY_LABELS[code]}: ${stat.caseCount} cases${stat.unsolvedCount ? `, ${stat.unsolvedCount} unsolved` : ""}`
                : COUNTRY_LABELS[code];
              featureLayer.bindTooltip(label, { sticky: true, opacity: 0.92 });
              featureLayer.on({
                click: () => {
                  const current = selectedCountryRef.current;
                  onSelectCountryRef.current?.(current === code ? "" : code);
                },
              });
            },
          });
          layer.addTo(map);
          geoJsonRef.current = layer;
        } catch {
          setHint("Map loaded · country boundaries unavailable");
        }
      } catch {
        setHint("Map failed to load — refresh the page");
      }
    })();

    return () => {
      cancelled = true;
      clusterRef.current = null;
      newsLayerRef.current = null;
      ghostLayerRef.current = null;
      heatLayerRef.current = null;
      arcsLayerRef.current = null;
      bboxLayerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
      geoJsonRef.current = null;
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init once
  }, []);

  // Case markers / heatmap
  useEffect(() => {
    if (!ready || !mapRef.current || !clusterRef.current) return;

    (async () => {
      const L = await getLeaflet();
      const map = mapRef.current!;
      const cluster = clusterRef.current!;

      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }

      cluster.clearLayers();
      caseMarkersRef.current.clear();
      markerPinRef.current.clear();

      const showCases = view.contentLayer === "cases" || view.contentLayer === "both";

      if (view.layerMode === "heatmap" && showCases && filteredPins.length) {
        cluster.clearLayers();
        const points = filteredPins.map((p) => [p.lat, p.lng, p.status === "unsolved" ? 1.2 : 0.8] as [number, number, number]);
        const heat = (L as typeof L & { heatLayer: (latlngs: [number, number, number][], opts: object) => Layer }).heatLayer(
          points,
          { radius: 28, blur: 22, maxZoom: 8, minOpacity: 0.35, gradient: { 0.15: "#1a1014", 0.4: "#640404", 0.7: "#d25b5b", 1: "#ffb020" } },
        );
        heat.addTo(map);
        heatLayerRef.current = heat;
      } else if (showCases) {
        for (const pin of contextualPins) {
          const crimeMatch = pinMatchesCrimeFilter(pin, view.crimeCategoryFilter);
          const dimmed = crimeFilterActive && !crimeMatch;
          const active = selectedCaseId === pin.id;
          const marker = L.marker([pin.lat, pin.lng], {
            unsolved: pin.status === "unsolved",
            caseId: pin.id,
            icon: L.divIcon({
              className: "monitor-leaflet-icon",
              html: markerHtml(pin, active, false, dimmed),
              iconSize: markerIconSize(active, false),
              iconAnchor: [
                markerIconSize(active, false)[0] / 2,
                markerIconSize(active, false)[1] / 2,
              ],
            }),
          } as L.MarkerOptions & { unsolved?: boolean; caseId?: string });

          marker.on("click", () => {
            if (dimmed) return;
            map.closePopup();
            onSelectCaseRef.current?.(pin.id);
          });
          marker.on("mouseover", () => {
            if (!dimmed) onHoverCaseRef.current?.(pin.id);
          });
          marker.on("mouseout", () => onHoverCaseRef.current?.(""));

          caseMarkersRef.current.set(pin.id, marker);
          markerPinRef.current.set(pin.id, pin);
          cluster.addLayer(marker);
        }
      }

    })();
  }, [filteredPins, contextualPins, ready, selectedCaseId, view.contentLayer, view.layerMode, view.crimeCategoryFilter]);

  // Update marker highlight on hover/select without rebuilding all markers
  useEffect(() => {
    if (!ready || !caseMarkersRef.current.size) return;
    void (async () => {
      const L = await getLeaflet();
      for (const [id, marker] of caseMarkersRef.current) {
        const pin = markerPinRef.current.get(id);
        if (!pin) continue;
        const crimeMatch = pinMatchesCrimeFilter(pin, view.crimeCategoryFilter);
        const dimmed = crimeFilterActive && !crimeMatch;
        const active = selectedCaseId === id;
        const hovered = hoveredCaseId === id;
        const size = markerIconSize(active, hovered);
        marker.setIcon(
          L.divIcon({
            className: "monitor-leaflet-icon",
            html: markerHtml(pin, active, hovered, dimmed),
            iconSize: size,
            iconAnchor: [size[0] / 2, size[1] / 2],
          }),
        );
        marker.setZIndexOffset(active ? 1000 : hovered ? 500 : 0);
      }
    })();
  }, [hoveredCaseId, selectedCaseId, ready, view.crimeCategoryFilter, crimeFilterActive]);

  // News markers
  useEffect(() => {
    if (!ready || !newsLayerRef.current) return;
    void (async () => {
      const L = await getLeaflet();
      const layer = newsLayerRef.current!;
      layer.clearLayers();
      const showNews = view.contentLayer === "news" || view.contentLayer === "both";
      if (!showNews) return;
      for (const item of newsPins) {
        const marker = L.marker([item.lat, item.lng], {
          icon: L.divIcon({
            className: "monitor-leaflet-icon",
            html: newsMarkerHtml(),
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          }),
        });
        const link = item.caseSlug
          ? `<a href="/?case=${escapeHtml(item.caseSlug)}">Linked dossier</a>`
          : "";
        marker.bindPopup(
          `<div class="monitor-popup"><strong>${escapeHtml(item.headline)}</strong><p class="monitor-popup-sub">${escapeHtml(item.summary.slice(0, 160))}…</p><p class="monitor-popup-meta">${escapeHtml(item.region)}</p>${link}</div>`,
          { maxWidth: 280 },
        );
        layer.addLayer(marker);
      }
    })();
  }, [newsPins, ready, view.contentLayer]);

  // Ghost markers
  useEffect(() => {
    if (!ready || !ghostLayerRef.current) return;
    void (async () => {
      const L = await getLeaflet();
      const layer = ghostLayerRef.current!;
      layer.clearLayers();
      if (!view.showGhostPins) return;
      for (const g of ghostPins) {
        const marker = L.marker([g.lat, g.lng], {
          icon: L.divIcon({
            className: "monitor-leaflet-icon",
            html: ghostMarkerHtml(),
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          }),
        });
        marker.bindTooltip(`${g.name} — estimated country pin (no city coords)`, { direction: "top" });
        marker.on("click", () => onSelectCaseRef.current?.(g.id));
        layer.addLayer(marker);
      }
    })();
  }, [ghostPins, ready, view.showGhostPins]);

  // Related arcs + compare arc
  useEffect(() => {
    if (!ready || !arcsLayerRef.current) return;
    void (async () => {
      const L = await getLeaflet();
      const layer = arcsLayerRef.current!;
      layer.clearLayers();
      const origin = filteredPins.find((p) => p.id === selectedCaseId);
      if (!origin) return;

      const compareTarget = compareCaseId
        ? filteredPins.find((p) => p.id === compareCaseId)
        : undefined;
      if (compareTarget) {
        const compareArc = L.polyline(
          [
            [origin.lat, origin.lng],
            [compareTarget.lat, compareTarget.lng],
          ],
          {
            color: "var(--map-pin-unsolved)",
            weight: 2.5,
            opacity: 0.75,
            dashArray: "4 6",
          },
        );
        layer.addLayer(compareArc);
        return;
      }

      if (!view.showRelatedArcs) return;
      for (const slug of origin.relatedCaseSlugs) {
        const target = pinIndex[slug] ?? filteredPins.find((p) => p.slug === slug);
        if (!target) continue;
        const arc = L.polyline(
          [
            [origin.lat, origin.lng],
            [target.lat, target.lng],
          ],
          {
            color: "var(--accent)",
            weight: 1.5,
            opacity: 0.55,
            dashArray: "6 8",
          },
        );
        layer.addLayer(arc);
      }
    })();
  }, [filteredPins, pinIndex, ready, selectedCaseId, compareCaseId, view.showRelatedArcs]);

  // Fly to both pins when comparing
  useEffect(() => {
    if (!ready || !mapRef.current || !selectedCaseId || !compareCaseId) return;
    const pinA = filteredPins.find((p) => p.id === selectedCaseId);
    const pinB = filteredPins.find((p) => p.id === compareCaseId);
    if (!pinA || !pinB) return;
    void getLeaflet().then((L) => {
      if (!mapRef.current) return;
      const bounds = L.latLngBounds([
        [pinA.lat, pinA.lng],
        [pinB.lat, pinB.lng],
      ]);
      mapRef.current.flyToBounds(bounds, { padding: [48, 48], duration: 0.9, maxZoom: 6 });
    });
  }, [compareCaseId, filteredPins, ready, selectedCaseId]);

  // Persistent bbox overlay
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    void (async () => {
      const L = await getLeaflet();
      const map = mapRef.current!;
      if (bboxLayerRef.current) {
        map.removeLayer(bboxLayerRef.current);
        bboxLayerRef.current = null;
      }
      if (!view.bboxFilter) return;
      const [[south, west], [north, east]] = view.bboxFilter;
      const rect = L.rectangle(
        [
          [south, west],
          [north, east],
        ],
        {
          color: "var(--accent)",
          weight: 1.5,
          dashArray: "6 4",
          fillColor: "var(--accent)",
          fillOpacity: 0.06,
        },
      );
      rect.addTo(map);
      bboxLayerRef.current = rect;
    })();
  }, [ready, view.bboxFilter]);

  // Recalculate map size on fullscreen toggle
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    requestAnimationFrame(() => {
      mapRef.current?.invalidateSize();
    });
  }, [isFullscreen, ready]);

  // Choropleth + country highlight
  useEffect(() => {
    if (!ready || !geoJsonRef.current) return;
    void (async () => {
      const map = mapRef.current!;

      if (highlightRef.current) {
        map.removeLayer(highlightRef.current);
        highlightRef.current = null;
      }

      geoJsonRef.current?.eachLayer((layer) => {
        const feature = layerFeature(layer);
        const iso3 = featureIso3(feature);
        const code = iso3 ? ISO3_TO_COUNTRY[iso3] : undefined;
        const active = selectedCountry && code === selectedCountry;
        const stat = code ? statsByCode.get(code) : undefined;
        const val = view.choroplethEnabled ? choroplethValue(stat, view.choroplethMetric) : 0;
        const fillOpacity = view.choroplethEnabled
          ? choroplethFillOpacity(val, choroplethMax)
          : active
            ? 0.15
            : 0.03;
        (layer as Path).setStyle({
          color: active ? "var(--accent)" : "var(--line-strong)",
          weight: active ? 2 : 0.6,
          fillColor: view.choroplethEnabled && val > 0 ? "var(--accent)" : "var(--line)",
          fillOpacity,
        });
      });

      if (selectedCountry) {
        const iso3 = COUNTRY_ISO3[selectedCountry];
        if (iso3 && geoJsonRef.current) {
          const match = geoJsonRef.current.getLayers().find((l) => featureIso3(layerFeature(l)) === iso3);
          if (match) highlightRef.current = match;
        }
      }

      // Only fly when the country selection changes — not on choropleth/filter churn
      const prev = prevSelectedCountryRef.current;
      if (selectedCountry !== prev) {
        prevSelectedCountryRef.current = selectedCountry;
        if (selectedCountry) {
          const bounds = COUNTRY_BOUNDS[selectedCountry];
          if (bounds) map.flyToBounds(bounds, { padding: [24, 24], duration: 0.8, maxZoom: 5 });
        } else if (filteredPins.length && clusterRef.current && view.layerMode === "pins") {
          const bounds = clusterRef.current.getBounds();
          if (bounds.isValid()) map.flyToBounds(bounds, { padding: [32, 32], duration: 0.8, maxZoom: 4 });
        }
      }
    })();
  }, [
    selectedCountry,
    ready,
    filteredPins.length,
    view.choroplethEnabled,
    view.choroplethMetric,
    view.layerMode,
    countryStats,
    choroplethMax,
    statsByCode,
  ]);

  // Fly to selected case (sidebar or map); offset for the selection card
  useEffect(() => {
    if (!ready || !selectedCaseId || !mapRef.current) return;
    if (compareCaseId) return;
    const pin = filteredPins.find((p) => p.id === selectedCaseId);
    if (!pin) return;
    const map = mapRef.current;
    map.flyTo([pin.lat, pin.lng], Math.max(map.getZoom(), 6), { duration: 0.5 });
    window.setTimeout(() => {
      if (!mapRef.current) return;
      if (window.matchMedia("(min-width: 1024px)").matches) {
        mapRef.current.panBy([-130, 0], { animate: true, duration: 0.25 });
      }
    }, 520);
  }, [selectedCaseId, compareCaseId, filteredPins, ready]);

  // Region preset fly
  useEffect(() => {
    if (!ready || !regionFlyRequest || !mapRef.current) return;
    mapRef.current.flyToBounds(regionFlyRequest.bounds, { padding: [24, 24], duration: 0.9, maxZoom: 4 });
  }, [regionFlyRequest, ready]);

  // Bbox drawing
  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const map = mapRef.current;

    if (!isDrawingBbox) {
      map.getContainer().style.cursor = "";
      map.dragging.enable();
      map.doubleClickZoom.enable();
      return;
    }

    map.dragging.disable();
    map.doubleClickZoom.disable();
    map.getContainer().style.cursor = "crosshair";
    let start: { lat: number; lng: number } | null = null;
    let rect: Layer | null = null;

    const onDown = (e: { latlng: { lat: number; lng: number } }) => {
      start = e.latlng;
      drawStartRef.current = { lat: e.latlng.lat, lng: e.latlng.lng };
    };

    const onMove = (e: { latlng: { lat: number; lng: number } }) => {
      if (!start) return;
      void getLeaflet().then((L) => {
        if (rect) map.removeLayer(rect);
        const bounds = L.latLngBounds([start!, e.latlng]);
        rect = L.rectangle(bounds, { color: "var(--accent)", weight: 1.5, fillOpacity: 0.08 });
        rect.addTo(map);
        drawRectRef.current = rect;
      });
    };

    const onUp = (e: { latlng: { lat: number; lng: number } }) => {
      if (!start) return;
      const south = Math.min(start.lat, e.latlng.lat);
      const north = Math.max(start.lat, e.latlng.lat);
      const west = Math.min(start.lng, e.latlng.lng);
      const east = Math.max(start.lng, e.latlng.lng);
      onBboxChangeRef.current?.([
        [south, west],
        [north, east],
      ]);
      start = null;
      map.getContainer().style.cursor = "";
    };

    map.on("mousedown", onDown);
    map.on("mousemove", onMove);
    map.on("mouseup", onUp);

    return () => {
      map.off("mousedown", onDown);
      map.off("mousemove", onMove);
      map.off("mouseup", onUp);
      map.getContainer().style.cursor = "";
      map.dragging.enable();
      map.doubleClickZoom.enable();
      if (rect) map.removeLayer(rect);
    };
  }, [isDrawingBbox, ready]);

  function resetView() {
    if (!mapRef.current) return;
    void (async () => {
      const L = await getLeaflet();
      if (!mapRef.current) return;
      if (clusterRef.current?.getLayers().length) {
        const bounds = clusterRef.current.getBounds();
        if (bounds.isValid()) {
          mapRef.current.fitBounds(bounds, { padding: [32, 32], maxZoom: 4 });
          return;
        }
      }
      if (filteredPins.length) {
        const latLngs = filteredPins.map((p) => [p.lat, p.lng] as [number, number]);
        if (latLngs.length === 1) mapRef.current.setView(latLngs[0], 3);
        else mapRef.current.fitBounds(L.latLngBounds(latLngs), { padding: [32, 32], maxZoom: 4 });
      } else {
        mapRef.current.setView(DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM);
      }
    })();
  }

  return (
    <div className={`monitor-map-wrap${selectedCaseId ? " has-selection" : ""}`}>
      <div ref={containerRef} className="monitor-leaflet-map" aria-label="Interactive world map" />
      <MonitorMapOverlay
        visibleCaseCount={filteredPins.length}
        totalCaseCount={pins.length}
        unsolvedVisible={unsolvedVisible}
        newsCount={
          view.contentLayer === "news" || view.contentLayer === "both" ? newsPins.length : 0
        }
        choroplethEnabled={view.choroplethEnabled}
        choroplethMetric={view.choroplethMetric}
        choroplethMax={choroplethMax}
        timelineLabel={`${view.timelineMinYear}–${view.timelineMaxYear}`}
        bboxActive={Boolean(view.bboxFilter)}
      />
      {filteredPins.length === 0 && pins.length > 0 ? (
        <div className="monitor-map-filtered-empty">
          <p className="display text-base">No cases match map filters</p>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            {filteredOutCount > 0
              ? `${filteredOutCount.toLocaleString()} dossiers hidden by timeline, provenance, area, or crime-type filters.`
              : "Adjust layers or clear filters to restore markers."}
          </p>
          {onClearMapFilters ? (
            <button type="button" className="btn btn-primary mt-3 text-sm" onClick={onClearMapFilters}>
              Clear map filters
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="monitor-map-float-controls">
        <button type="button" className="monitor-map-btn" onClick={resetView} title="Reset view">
          ⟲
        </button>
      </div>
      <div className="monitor-map-toolbar">
        <span className="monitor-map-hint">{hint}</span>
      </div>
      <div className={`monitor-map-legend ${legendOpen ? "is-open" : "is-collapsed"}`}>
        <button
          type="button"
          className="monitor-legend-toggle"
          onClick={() => setLegendOpen((v) => !v)}
          aria-expanded={legendOpen}
        >
          <span className="monitor-legend-toggle-label">Map legend</span>
          <span className="monitor-legend-toggle-hint">{legendOpen ? "Hide" : "Show"}</span>
        </button>
        {legendOpen ? (
          <div className="monitor-legend-body">
            <span className="monitor-legend-heading">Crime types</span>
            <div className="monitor-legend-crime-grid">
              {CRIME_CATEGORY_FILTER_ORDER.filter((cat) => cat !== "other").map((cat) => (
                <span key={cat} className="monitor-legend-item">
                  <span
                    className={`monitor-legend-marker ${markerCategoryClass(cat)} ${markerShapeClass(cat)}`}
                    aria-hidden
                  />
                  {CRIME_CATEGORY_LABELS[cat]}
                </span>
              ))}
            </div>
            <span className="monitor-legend-heading">Status</span>
            <span className="monitor-legend-item">
              <span className="monitor-legend-marker status-ring-closed" aria-hidden /> Closed / historical
            </span>
            <span className="monitor-legend-item">
              <span className="monitor-legend-marker status-ring-unsolved" aria-hidden /> Unsolved (amber ring)
            </span>
            <span className="monitor-legend-item">
              <span className="monitor-news-marker monitor-legend-news">◆</span> News
            </span>
            {view.showGhostPins ? (
              <span className="monitor-legend-item">
                <span className="monitor-ghost-marker monitor-legend-ghost">?</span> Estimated pin
              </span>
            ) : null}
            {crimeFilterActive ? (
              <span className="monitor-legend-item">
                <span className="monitor-legend-marker is-dimmed-preview" aria-hidden /> Dimmed = filtered out
              </span>
            ) : null}
            {filteredOutCount > 0 ? (
              <span className="monitor-legend-filter-note">
                {filteredOutCount.toLocaleString()} filtered out
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function useMemoMap(stats: CountryMonitorStat[]): Map<CountryCode, CountryMonitorStat> {
  const ref = useRef<Map<CountryCode, CountryMonitorStat>>(new Map());
  const key = stats.map((s) => `${s.code}:${s.caseCount}:${s.unsolvedCount}`).join("|");
  const prevKey = useRef("");
  if (prevKey.current !== key) {
    ref.current = new Map(stats.map((s) => [s.code, s]));
    prevKey.current = key;
  }
  return ref.current;
}

/** Selection panel shown when a map pin is clicked. */
export function MonitorCaseCard({
  pin,
  onClose,
  cardRef,
  comparePin,
}: {
  pin: MonitorCasePin;
  onClose?: () => void;
  cardRef?: RefObject<HTMLDivElement | null>;
  comparePin?: MonitorCasePin | null;
}) {
  const unsolved = pin.status === "unsolved";
  const titleId = `monitor-case-title-${pin.id}`;
  const accLabel =
    pin.coordAccuracy === "city"
      ? "City-level pin"
      : pin.coordAccuracy === "centroid"
        ? "Country estimate"
        : "Regional estimate";
  const tierLabel =
    pin.provenanceTier === "verified"
      ? "Verified"
      : pin.provenanceTier === "curated"
        ? "Curated"
        : pin.provenanceTier === "composite"
          ? "Teaching"
          : "Draft";
  const categoryLabel = pin.crimeCategories.map((c) => CRIME_CATEGORY_LABELS[c]).join(" · ");
  const yearLabel = `${pin.yearStart}${pin.yearEnd ? `–${pin.yearEnd}` : ""}`;

  useEffect(() => {
    cardRef?.current?.focus({ preventScroll: true });
  }, [pin.id, cardRef]);

  return (
    <div
      ref={cardRef}
      className="monitor-case-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="monitor-case-card-accent" data-status={pin.status} />
      {pin.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={pin.imageUrl} alt="" className="monitor-case-card-img" loading="lazy" />
      ) : null}
      <div className="monitor-case-card-body">
        <div className="monitor-case-card-top">
          <div className="monitor-case-card-meta">
            <span className="monitor-case-card-year">{yearLabel}</span>
            {unsolved ? <span className="monitor-pill monitor-pill-open">Unsolved</span> : (
              <span className="monitor-pill">Closed</span>
            )}
            <span className="monitor-pill monitor-pill-lang">{tierLabel}</span>
          </div>
          {onClose ? (
            <button type="button" onClick={onClose} className="monitor-case-close" aria-label="Deselect case">
              ×
            </button>
          ) : null}
        </div>
        <h3 id={titleId} className="monitor-case-card-title display">
          {pin.name}
        </h3>
        <p className="monitor-case-card-subtitle">{pin.subtitle}</p>
        <dl className="monitor-case-card-facts">
          <div>
            <dt>Location</dt>
            <dd>{COUNTRY_LABELS[pin.country]}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{categoryLabel}</dd>
          </div>
          <div>
            <dt>Map pin</dt>
            <dd>
              {accLabel} · {pin.lat.toFixed(2)}°, {pin.lng.toFixed(2)}°
            </dd>
          </div>
        </dl>
        {comparePin ? (
          <p className="monitor-case-card-compare">
            Comparing with {comparePin.name} ({comparePin.yearStart})
          </p>
        ) : null}
        <div className="monitor-case-card-actions">
          <OpenDossierLink slug={pin.slug} className="btn btn-primary monitor-case-card-primary">
            Open dossier
          </OpenDossierLink>
          <ShareMonitorLink slug={pin.slug} />
        </div>
      </div>
    </div>
  );
}

function ShareMonitorLink({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const url = `${window.location.origin}/?case=${encodeURIComponent(slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <button type="button" onClick={() => void copyLink()} className="btn btn-ghost text-sm">
      {copied ? "Link copied" : "Copy map link"}
    </button>
  );
}
