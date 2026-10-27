const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const reserva = net.createServer();
  await new Promise((resolve, reject) => { reserva.once('error', reject); reserva.listen(0, '127.0.0.1', resolve); });
  const puerto = reserva.address().port;
  await new Promise(resolve => reserva.close(resolve));
  const proceso = spawn(process.execPath, [require.resolve('expo/bin/cli'), 'start', '--go', '--localhost', '--port', String(puerto), '--max-workers', '2'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, CI: '1', EXPO_NO_CACHE: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let salida = '';
  proceso.stdout.on('data', datos => { salida = (salida + datos).slice(-3000); });
  proceso.stderr.on('data', datos => { salida = (salida + datos).slice(-3000); });
  try {
    for (let intento = 0; intento < 60; intento++) {
      if (proceso.exitCode !== null) throw new Error('Expo terminó antes de iniciar: ' + salida);
      try {
        const respuesta = await fetch('http://127.0.0.1:' + puerto, { headers: { 'expo-platform': 'android', Accept: 'application/expo+json' }, signal: AbortSignal.timeout(3000) });
        if (respuesta.ok) {
          const manifiesto = await respuesta.json();
          const configuracion = manifiesto.extra?.expoClient;
          assert.equal(configuracion?.slug, 'control-gastos');
          assert.equal(configuracion?.sdkVersion, '58.0.0');
          console.log('Servidor Expo Go iniciado correctamente. Proyecto: control-gastos. SDK: 58.0.0.');
          return;
        }
      } catch (error) {
        if (error.code === 'ERR_ASSERTION') throw error;
      }
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    throw new Error('No se obtuvo el manifiesto de Expo Go: ' + salida);
  } finally {
    proceso.kill();
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
