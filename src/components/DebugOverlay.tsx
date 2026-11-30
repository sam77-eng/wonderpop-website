import React, { useEffect, useState } from 'react';
import { useQuality } from '../hooks/useQuality';
import { perfStats } from './canvas/perfStats';

export const DebugOverlay: React.FC = () => {
  const { quality, preference, dpr, gpuName } = useQuality();
  const [enabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('debug') === '1';
  });

  const [snapshot, setSnapshot] = useState({
    fps: 60,
    frameTimeMs: 16.6,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    heapMB: 0,
  });

  useEffect(() => {
    if (!enabled) return;

    const id = setInterval(() => {
      const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
      setSnapshot({
        fps: Math.round(perfStats.fps),
        frameTimeMs: Number(perfStats.frameTimeMs.toFixed(1)),
        drawCalls: perfStats.drawCalls,
        triangles: perfStats.triangles,
        geometries: perfStats.geometries,
        textures: perfStats.textures,
        heapMB: mem ? Math.round(mem.usedJSHeapSize / (1024 * 1024)) : 0,
      });
    }, 250);

    return () => clearInterval(id);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="fixed bottom-3 left-3 z-[9999] bg-black/85 text-green-400 font-mono text-[11px] leading-relaxed p-3 rounded-xl border border-green-500/30 shadow-xl pointer-events-none select-none min-w-[210px]">
      <div className="font-bold text-white mb-1">WONDERPOP PERF (?debug=1)</div>
      <div>FPS: {snapshot.fps} ({snapshot.frameTimeMs} ms)</div>
      <div>Tier: {quality.toUpperCase()} (pref: {preference})</div>
      <div>DPR: {dpr.toFixed(2)}</div>
      <div>Draw Calls: {snapshot.drawCalls}</div>
      <div>Triangles: {snapshot.triangles}</div>
      <div>Geometries: {snapshot.geometries} | Textures: {snapshot.textures}</div>
      {snapshot.heapMB > 0 && <div>JS Heap: {snapshot.heapMB} MB</div>}
      <div className="text-white/60 truncate max-w-[200px]">GPU: {gpuName}</div>
    </div>
  );
};
