const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// Usa el runtime compatible del proyecto sin cambiar el Node global del equipo.
const ejecutableLocal = path.join(__dirname, '..', 'node_modules', 'node', 'bin', process.platform === 'win32' ? 'node.exe' : 'node');
const ejecutable = fs.existsSync(ejecutableLocal) ? ejecutableLocal : process.execPath;
const entorno = { ...process.env };
const clavePath = Object.keys(entorno).find(clave => clave.toLowerCase() === 'path') || 'PATH';
entorno[clavePath] = path.dirname(ejecutable) + path.delimiter + (entorno[clavePath] || '');
const resultado = spawnSync(ejecutable, [require.resolve('expo/bin/cli'), ...process.argv.slice(2)], { stdio: 'inherit', env: entorno });
if (resultado.error) {
  console.error('No se pudo iniciar Expo:', resultado.error.message);
  process.exitCode = 1;
} else {
  process.exitCode = resultado.status ?? 1;
}
