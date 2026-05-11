import { MapContainer, TileLayer, Polygon, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const PLAYER_COLORS = [
  { fill: '#3b82f6', border: '#1d4ed8' }, // blue
  { fill: '#22c55e', border: '#15803d' }, // green
  { fill: '#f97316', border: '#c2410c' }, // orange
  { fill: '#a855f7', border: '#7e22ce' }, // purple
  { fill: '#ec4899', border: '#be185d' }, // pink
  { fill: '#14b8a6', border: '#0f766e' }, // teal
];

const FREE_COLOR = { fill: '#94a3b8', border: '#64748b' };

// All coordinates are [lat, lng] for react-leaflet Polygon
const ZONE_POLYGONS: Record<string, [number, number][]> = {
  mitte: [
    [52.485, 13.32], [52.485, 13.47], [52.545, 13.47], [52.545, 13.32],
  ],
  west: [
    [52.455, 13.09], [52.455, 13.32], [52.585, 13.32], [52.585, 13.09],
  ],
  nord: [
    [52.545, 13.25], [52.545, 13.52], [52.68, 13.52], [52.68, 13.25],
  ],
  ost: [
    [52.415, 13.47], [52.415, 13.77], [52.585, 13.77], [52.585, 13.47],
  ],
  sued: [
    [52.33, 13.20], [52.33, 13.485], [52.485, 13.485], [52.485, 13.20],
  ],
};

// Umland rendered as 4 strips surrounding the Berlin zones (frame effect)
const UMLAND_POLYS: [number, number][][] = [
  // North band
  [[52.68, 12.7], [52.68, 14.0], [52.95, 14.0], [52.95, 12.7]],
  // South band
  [[52.05, 12.7], [52.05, 14.0], [52.33, 14.0], [52.33, 12.7]],
  // West band
  [[52.33, 12.7], [52.33, 13.09], [52.68, 13.09], [52.68, 12.7]],
  // East band
  [[52.33, 13.77], [52.33, 14.0], [52.68, 14.0], [52.68, 13.77]],
];

interface ZoneScore {
  id: string;
  name: string;
  description: string;
  emoji: string;
  leader: { userId: number; name: string; points: number } | null;
  scores: { userId: number; name: string; points: number }[];
}

interface BerlinMapProps {
  zoneScores: ZoneScore[];
  userIds: number[];
}

function getColor(leader: ZoneScore['leader'], userIds: number[]) {
  if (!leader) return FREE_COLOR;
  const idx = userIds.indexOf(leader.userId);
  return PLAYER_COLORS[idx % PLAYER_COLORS.length] ?? FREE_COLOR;
}

export default function BerlinMap({ zoneScores, userIds }: BerlinMapProps) {
  const umlandZone = zoneScores.find((z) => z.id === 'umland');
  const umlandColor = getColor(umlandZone?.leader ?? null, userIds);

  return (
    <div className="overflow-hidden rounded-2xl border border-border" style={{ height: 420 }}>
      <MapContainer
        center={[52.52, 13.405]}
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Umland — rendered first so Berlin zones sit on top */}
        {UMLAND_POLYS.map((coords, i) => (
          <Polygon
            key={`umland-${i}`}
            positions={coords}
            pathOptions={{
              fillColor: umlandColor.fill,
              fillOpacity: umlandZone?.leader ? 0.38 : 0.18,
              color: umlandColor.border,
              weight: 1,
            }}
          >
            {i === 0 && umlandZone && (
              <Tooltip sticky>
                <div className="min-w-[160px]">
                  <div className="font-bold">{umlandZone.emoji} {umlandZone.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{umlandZone.description}</div>
                  {umlandZone.leader ? (
                    <>
                      <div className="mt-1.5 font-semibold text-sm">👑 {umlandZone.leader.name}</div>
                      {umlandZone.scores.slice(0, 3).map((s) => (
                        <div key={s.userId} className="text-xs flex justify-between gap-4">
                          <span>{s.name}</span><span>{s.points} Pkt</span>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="mt-1 text-xs italic text-gray-400">Noch frei — sei der Erste!</div>
                  )}
                </div>
              </Tooltip>
            )}
          </Polygon>
        ))}

        {/* Berlin zones */}
        {zoneScores
          .filter((z) => z.id !== 'umland')
          .map((zone) => {
            const coords = ZONE_POLYGONS[zone.id];
            if (!coords) return null;
            const color = getColor(zone.leader, userIds);
            return (
              <Polygon
                key={`${zone.id}-${zone.leader?.name ?? 'free'}`}
                positions={coords}
                pathOptions={{
                  fillColor: color.fill,
                  fillOpacity: zone.leader ? 0.52 : 0.2,
                  color: color.border,
                  weight: zone.leader ? 2.5 : 1.5,
                }}
              >
                <Tooltip sticky>
                  <div className="min-w-[170px]">
                    <div className="font-bold">{zone.emoji} {zone.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{zone.description}</div>
                    {zone.leader ? (
                      <>
                        <div className="mt-1.5 font-semibold text-sm">👑 {zone.leader.name} führt</div>
                        {zone.scores.slice(0, 3).map((s, i) => (
                          <div key={s.userId} className="text-xs flex justify-between gap-4">
                            <span>{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} {s.name}</span>
                            <span>{s.points} Pkt</span>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div className="mt-1 text-xs italic text-gray-400">Noch frei — sei der Erste!</div>
                    )}
                  </div>
                </Tooltip>
              </Polygon>
            );
          })}
      </MapContainer>
    </div>
  );
}
