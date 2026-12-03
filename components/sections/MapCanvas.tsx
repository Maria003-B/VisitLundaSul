"use client";

import L from "leaflet";
import {
  LeafletContext,
  createLeafletContext,
} from "@react-leaflet/core";
import { Marker, Popup, TileLayer, useMap, ZoomControl } from "react-leaflet";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Coordinates } from "@/types/content";

export type MapPoint = {
  id: string;
  title: string;
  category: "municipality" | "tourism" | "investment" | "business";
  municipality: string;
  coordinates: Coordinates;
};

const categoryLabels = {
  municipality: "Município",
  tourism: "Turismo",
  investment: "Investimento",
  business: "Empresa",
};

function isValidCoordinates([latitude, longitude]: Coordinates) {
  return (
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function MapViewport({
  points,
  focus,
}: {
  points: MapPoint[];
  focus: Coordinates | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!points.length) return;
    if (!focus) {
      const bounds = L.latLngBounds(points.map((point) => point.coordinates));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 9 });
      return;
    }
    if (!isValidCoordinates(focus)) {
      throw new RangeError("As coordenadas de foco do mapa são inválidas.");
    }

    const container = map.getContainer();
    if (!container.isConnected || !map.getPane("mapPane")) return;
    map.flyTo(focus, Math.max(map.getZoom(), 10), { duration: 0.35 });
  }, [focus, map, points]);

  return null;
}

function StrictModeSafeMapContainer({
  children,
}: {
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [context, setContext] = useState<ReturnType<typeof createLeafletContext> | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      minZoom: 7,
      maxZoom: 15,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
      scrollWheelZoom: false,
      zoomControl: false,
    });
    map.setView([-9.95, 20.25], 7);
    mapRef.current = map;
    setContext(createLeafletContext(map));

    let resizeFrame: number | null = null;
    const scheduleSizeUpdate = () => {
      if (resizeFrame !== null) {
        cancelAnimationFrame(resizeFrame);
      }
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null;
        if (
          mapRef.current === map &&
          container.isConnected &&
          map.getPane("mapPane")
        ) {
          map.invalidateSize({ pan: false });
        }
      });
    };

    let resizeObserver: ResizeObserver | null = null;
    let resizeHandler: (() => void) | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleSizeUpdate);
      resizeObserver.observe(container);
    } else {
      resizeHandler = scheduleSizeUpdate;
      window.addEventListener("resize", scheduleSizeUpdate);
    }
    scheduleSizeUpdate();

    return () => {
      resizeObserver?.disconnect();
      if (resizeHandler) {
        window.removeEventListener("resize", resizeHandler);
      }
      if (resizeFrame !== null) {
        cancelAnimationFrame(resizeFrame);
      }
      map.remove();
      if (mapRef.current === map) mapRef.current = null;
    };
  }, []);

  const activeContext =
    context?.map.getPane("mapPane") ? context : null;

  return (
    <div
      ref={containerRef}
      className="home-leaflet-map"
      aria-label="Mapa interactivo da província da Lunda Sul"
    >
      {activeContext && (
        <LeafletContext.Provider value={activeContext}>
          {children}
        </LeafletContext.Provider>
      )}
    </div>
  );
}

export function MapCanvas({
  points,
  focus,
  selectedPointId,
  onSelect,
}: {
  points: MapPoint[];
  focus: Coordinates | null;
  selectedPointId: string | null;
  onSelect: (point: MapPoint) => void;
}) {
  if (focus && !isValidCoordinates(focus)) {
    throw new RangeError("As coordenadas de foco do mapa são inválidas.");
  }
  if (points.some((point) => !isValidCoordinates(point.coordinates))) {
    throw new RangeError("Um ponto do mapa tem coordenadas inválidas.");
  }

  const icons = useMemo(
    () =>
      new Map(
        points.map((point) => {
          const selected = point.id === selectedPointId;
          const size = selected ? 36 : 32;
          const height = selected ? 47 : 42;
          const color = selected
            ? "var(--home-gold, #d7ad56)"
            : "var(--home-green, #426a45)";
          return [
            point.id,
            L.divIcon({
              className: `home-map-marker${selected ? " is-selected" : ""}`,
              html: `<svg aria-hidden="true" viewBox="0 0 32 42" width="${size}" height="${height}" xmlns="http://www.w3.org/2000/svg"><path d="M16 1.5C7.99 1.5 1.5 7.99 1.5 16c0 10.1 14.5 24.5 14.5 24.5S30.5 26.1 30.5 16C30.5 7.99 24.01 1.5 16 1.5Z" fill="${color}"/><circle cx="16" cy="16" r="5.3" fill="#fff"/></svg>`,
              iconSize: [size, height],
              iconAnchor: [size / 2, height],
            }),
          ] as const;
        }),
      ),
    [points, selectedPointId],
  );

  return (
    <StrictModeSafeMapContainer>
      <MapViewport points={points} focus={focus} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ZoomControl position="bottomright" />
      {points.map((point) => (
        <Marker
          key={`${point.category}-${point.id}`}
          position={point.coordinates}
          icon={icons.get(point.id)}
          title={point.title}
          alt={point.title}
          keyboard
          eventHandlers={{ click: () => onSelect(point) }}
        >
          <Popup>
            <strong>{point.title}</strong>
            <br />
            {point.municipality} · {categoryLabels[point.category]}
          </Popup>
        </Marker>
      ))}
    </StrictModeSafeMapContainer>
  );
}
