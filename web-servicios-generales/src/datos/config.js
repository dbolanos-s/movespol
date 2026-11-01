import { useSyncExternalStore } from 'react';

// Parámetros que define Servicios Generales (no dependen de sensores ni de APIs). Se guardan en este navegador.
const KEY = 'movespol-sg-config-v1';
export const DEFCFG = { thrStop: 30, thrBikes: 5, thrOcc: 90, waitMin: 3, auto: true, expressOn: true, completaOn: true, expressMax: 2 };

let cfg = { ...DEFCFG };
try { const r = localStorage.getItem(KEY); if (r) cfg = { ...cfg, ...JSON.parse(r) }; } catch { /* sin almacenamiento */ }
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* sin almacenamiento */ } };

export const setCfg = (k, v) => { cfg = { ...cfg, [k]: v }; save(); emit(); };
export const resetCfg = () => { cfg = { ...DEFCFG }; save(); emit(); };
export const useCfg = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => cfg);
