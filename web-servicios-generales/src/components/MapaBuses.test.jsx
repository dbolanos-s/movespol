import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import MapaBuses from './MapaBuses.jsx';

describe('MapaBuses', () => {
  it('muestra un estado de error claro cuando Google Maps no está configurado', () => {
    render(<MapaBuses />);
    expect(screen.getByRole('alert').textContent).toMatch(/Google Maps no está configurado/);
  });
});
