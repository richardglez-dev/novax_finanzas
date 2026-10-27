# Migración del frontend a Expo SDK 58

Actualización solicitada por el usuario el 26/10/2026 para usar Expo Go SDK 58.

## Versiones

- Expo: 58.0.19.
- React: 19.3.0.
- React Native: 0.88.0 estable.
- React Navigation: native 7.5.1, native-stack y bottom-tabs 7.21.0.
- TypeScript: 6.0.3, tipos React 19.3.
- Módulos Expo y bibliotecas nativas: versiones alineadas con bundledNativeModules de SDK 58; ver package-lock.json.
- Node: runtime 22 incluido en devDependencies; scripts de Expo seleccionan el ejecutable local para no modificar el Node global del backend.

## Uso

Cerrar con Ctrl+C la terminal que ejecutaba el Metro anterior. Desde el frontend:

```powershell
cd C:\ReactNative\control_gastos_frontend
npm start -- --clear
```

Escanear el QR con Expo Go SDK 58. Mantener el backend iniciado en otra terminal. Se conserva el archivo .env del frontend con EXPO_PUBLIC_API_URL y la arquitectura Datos/Dominio/Presentacion con componentes en español.

Para una instalación nueva usar npm ci. Si Node global es 20, npm puede advertir sobre engines durante instalación; el proyecto instala Node 22 de desarrollo y npm start usa scripts/ejecutarExpo.cjs para seleccionar el runtime compatible. Para ejecutar CLIs manualmente fuera de los scripts se recomienda instalar Node global 22.13+ de una línea admitida por Expo. No se cambió la instalación global en esta sesión.

```powershell
npm run typecheck
npm test
npm run expo:check
npm run export:android
npm run export:ios
```

Las exportaciones van a dist/android y dist/ios. Son bundles, no APK/IPA ni prueba de ejecución en dispositivo.

## Decisiones

Se usó la plantilla oficial SDK 58 como referencia para React, React Native, TypeScript y tipos. Se conserva React Navigation y se actualiza su versión mayor para las bibliotecas nativas nuevas. No se introducen Expo Router ni otro sistema de estado. No existen directorios nativos android/ios que deban regenerarse en este proyecto.

Se conservó respaldo de configuración SDK 52 en .respaldo-sdk52, excluido de Git. El análisis arquitectónico de APP INMO conserva las versiones históricas originales, porque describe los repositorios de referencia y no el estado nuevo.

Un servidor Metro previo mantenía abierta node_modules y Windows rechazó detener ese proceso. La resolución limpia se realizó desde una carpeta temporal, sin --force ni --legacy-peer-deps, y se instaló desde el nuevo lockfile. El usuario debe reiniciar la terminal anterior antes de abrir la app actualizada.

## Referencias

- https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
- https://expo.dev/changelog/sdk-58
- https://reactnavigation.org/docs/upgrading-from-6.x/

Los resultados de validación se registran al finalizar la actualización.
