import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart2, Ruler, Flame, Bike, Footprints } from 'lucide-react';

interface ActivityEntry {
  id: number;
  sport: string;
  distance: number;
  durationMinutes: number;
  date: string;
  calories: number;
  milestoneBonus?: number;
  speedBonus?: number;
}

const SPORT_POINTS: Record<string, number> = { laufen: 16, radfahren: 4, gehen: 6 };

const SPORT_COLORS: Record<string, string> = {
  laufen: '#22c55e',
  radfahren: '#3b82f6',
  gehen: '#f97316',
};

const SPORT_LABELS: Record<string, string> = {
  laufen: 'Laufen',
  radfahren: 'Radfahren',
  gehen: 'Gehen',
};

function paceMinPerKm(a: ActivityEntry): number {
  if (!a.durationMinutes || a.durationMinutes <= 0 || a.distance <= 0) return 0;
  return a.durationMinutes / a.distance;
}

function speedKmh(a: ActivityEntry): number {
  if (!a.durationMinutes || a.durationMinutes <= 0) return 0;
  return (a.distance / a.durationMinutes) * 60;
}

function formatPace(minPerKm: number): string {
  const mins = Math.floor(minPerKm);
  const secs = Math.round((minPerKm - mins) * 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function ptForActivity(a: ActivityEntry): number {
  const base = Math.round(a.distance * (SPORT_POINTS[a.sport] ?? 0));
  return base + (a.milestoneBonus ?? 0) + (a.speedBonus ?? 0);
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[190px] items-center justify-center rounded-2xl border border-dashed border-border text-center text-sm text-muted-foreground px-4">
      {message}
    </div>
  );
}

interface PlayerStatsProps {
  userName: string;
  activities: ActivityEntry[];
}

export default function PlayerStats({ userName, activities }: PlayerStatsProps) {
  if (activities.length === 0) {
    return (
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5" /> Persönliche Statistiken — {userName}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground italic">
            Noch keine Aktivitäten vorhanden. Trage deine erste Aktivität ein, um Statistiken zu sehen.
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalKm = activities.reduce((s, a) => s + a.distance, 0);
  const totalKcal = activities.reduce((s, a) => s + (a.calories || 0), 0);

  // Running pace (min/km) — lower is faster
  const runActivities = activities
    .filter((a) => a.sport === 'laufen' && a.durationMinutes > 0 && a.distance > 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  const avgPace = runActivities.length > 0
    ? runActivities.reduce((s, a) => s + paceMinPerKm(a), 0) / runActivities.length
    : 0;

  const runTrend = runActivities.map((a) => ({
    date: a.date,
    pace: Math.round(paceMinPerKm(a) * 100) / 100,
  }));

  // Biking speed (km/h) — higher is faster
  const bikeActivities = activities
    .filter((a) => a.sport === 'radfahren' && a.durationMinutes > 0 && a.distance > 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  const avgSpeed = bikeActivities.length > 0
    ? bikeActivities.reduce((s, a) => s + speedKmh(a), 0) / bikeActivities.length
    : 0;

  const bikeTrend = bikeActivities.map((a) => ({
    date: a.date,
    speed: Math.round(speedKmh(a) * 10) / 10,
  }));

  // Distance by sport
  const sportMap: Record<string, number> = {};
  for (const a of activities) {
    sportMap[a.sport] = (sportMap[a.sport] ?? 0) + a.distance;
  }
  const distBySport = Object.entries(sportMap).map(([sport, km]) => ({
    sport: SPORT_LABELS[sport] ?? sport,
    km: Math.round(km * 10) / 10,
    color: SPORT_COLORS[sport] ?? '#94a3b8',
    rawSport: sport,
  }));

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart2 className="h-5 w-5" /> Persönliche Statistiken — {userName}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">

        {/* Summary pills */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Ruler className="h-4 w-4" /> Gesamtdistanz
            </div>
            <div className="mt-1 text-xl font-bold">{Math.round(totalKm * 10) / 10} km</div>
          </div>
          <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Flame className="h-4 w-4 text-orange-400" /> Kalorien
            </div>
            <div className="mt-1 text-xl font-bold">{totalKcal > 0 ? `${totalKcal} kcal` : '—'}</div>
          </div>
          <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Footprints className="h-4 w-4 text-green-500" /> Ø Lauftempo
            </div>
            <div className="mt-1 text-xl font-bold">
              {avgPace > 0 ? `${formatPace(avgPace)} min/km` : '—'}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Bike className="h-4 w-4 text-blue-500" /> Ø Radtempo
            </div>
            <div className="mt-1 text-xl font-bold">
              {avgSpeed > 0 ? `${avgSpeed.toFixed(1)} km/h` : '—'}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Distance by sport */}
          <div>
            <h3 className="mb-3 text-sm font-semibold">Distanz nach Sportart (km)</h3>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={distBySport} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} unit=" km" />
                <YAxis type="category" dataKey="sport" tick={{ fontSize: 12 }} width={72} />
                <Tooltip formatter={(v: number) => [`${v} km`, 'Distanz']} />
                <Bar dataKey="km" radius={[0, 6, 6, 0]}>
                  {distBySport.map((entry) => (
                    <Cell key={entry.rawSport} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Running pace (min/km) */}
          <div>
            <h3 className="mb-1 text-sm font-semibold">🏃 Lauftempo (min/km)</h3>
            <p className="mb-2 text-xs text-muted-foreground">Niedriger = schneller</p>
            {runTrend.length >= 2 ? (
              <ResponsiveContainer width="100%" height={190}>
                <LineChart data={runTrend} margin={{ left: 4, right: 16, top: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    width={52}
                    reversed
                    tickFormatter={(v: number) => formatPace(v)}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    formatter={(v: number) => [`${formatPace(v)} min/km`, 'Tempo']}
                  />
                  <Line
                    type="monotone"
                    dataKey="pace"
                    stroke={SPORT_COLORS.laufen}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart
                message={
                  runTrend.length === 1
                    ? 'Mindestens 2 Läufe mit Dauer nötig'
                    : 'Keine Laufaktivitäten mit Dauer vorhanden'
                }
              />
            )}
          </div>

          {/* Biking speed (km/h) */}
          <div>
            <h3 className="mb-1 text-sm font-semibold">🚴 Radtempo (km/h)</h3>
            <p className="mb-2 text-xs text-muted-foreground">Höher = schneller</p>
            {bikeTrend.length >= 2 ? (
              <ResponsiveContainer width="100%" height={190}>
                <LineChart data={bikeTrend} margin={{ left: 4, right: 16, top: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    unit=" km/h"
                    width={56}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip formatter={(v: number) => [`${v} km/h`, 'Geschwindigkeit']} />
                  <Line
                    type="monotone"
                    dataKey="speed"
                    stroke={SPORT_COLORS.radfahren}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart
                message={
                  bikeTrend.length === 1
                    ? 'Mindestens 2 Radfahrten mit Dauer nötig'
                    : 'Keine Radfahrten mit Dauer vorhanden'
                }
              />
            )}
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
