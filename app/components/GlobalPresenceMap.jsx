"use client";

import { memo, useMemo } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const highlightCountries = {
  Russia: ["Russia", "Russian Federation"],
  "United States": ["United States", "United States of America"],
  Paraguay: ["Paraguay"],
  Germany: ["Germany"],
  Italy: ["Italy"],
  Spain: ["Spain"],
};

function MapComponent({ onSelectCountry, selectedCountry }) {
  const aliasLookup = useMemo(() => {
    const lookup = new Map();
    Object.entries(highlightCountries).forEach(([canonical, aliases]) => {
      aliases.forEach((alias) => lookup.set(alias, canonical));
    });
    return lookup;
  }, []);

  return (
    <ComposableMap projectionConfig={{ scale: 150 }} width={900} height={420}>
      <Geographies geography={geoUrl}>
        {({ geographies }) =>
          geographies.map((geo) => {
            const name = geo.properties.NAME || geo.properties.name || "";
            const canonicalName = aliasLookup.get(name);
            const isHighlighted = Boolean(canonicalName);
            const isSelected =
              isHighlighted && canonicalName === selectedCountry;

            return (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                onClick={() => {
                  if (isHighlighted && onSelectCountry) {
                    onSelectCountry(canonicalName);
                  }
                }}
                fill={
                  isSelected
                    ? "#0f3e91"
                    : isHighlighted
                    ? "#1f6feb"
                    : "#f7f7f7"
                }
                stroke="#d1d5db"
                strokeWidth={0.5}
                style={{
                  default: {
                    outline: "none",
                    cursor: isHighlighted ? "pointer" : "default",
                  },
                  hover: {
                    fill: isHighlighted ? "#1a5cc4" : "#cfe3ff",
                    outline: "none",
                  },
                  pressed: { outline: "none" },
                }}
              />
            );
          })
        }
      </Geographies>
    </ComposableMap>
  );
}

const GlobalPresenceMap = memo(MapComponent);

export default GlobalPresenceMap;
