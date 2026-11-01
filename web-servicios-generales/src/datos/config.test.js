import { describe, it, expect } from 'vitest';
import { DEFCFG, setCfg, resetCfg } from './config.js';
import { useDatosEnVivo } from './enVivo.js';

describe('datos', () => {
  it('sin sensores conectados no hay datos simulados', () => {
    const d = useDatosEnVivo();
    expect(d.conectado).toBe(false);
    expect(d.buses).toHaveLength(0);
    expect(d.concentracion).toBeNull();
    expect(d.bicis).toBeNull();
    expect(d.alertas).toHaveLength(0);
  });
  it('los parámetros se pueden cambiar y restablecer', () => {
    setCfg('thrStop', 45);
    resetCfg();
    expect(DEFCFG.thrStop).toBe(30);
  });
});
