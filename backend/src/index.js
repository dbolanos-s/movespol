import { buildApp } from './app.js';
import { config } from './config/env.js';

buildApp().listen(config.port, () => {
  console.log(`MoveSpol backend en puerto ${config.port} (simulado=${config.simulate})`);
});
