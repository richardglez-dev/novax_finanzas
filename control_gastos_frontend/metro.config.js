const { getDefaultConfig } = require('expo/metro-config');

const configuracion = getDefaultConfig(__dirname);
const exclusionesPrevias = configuracion.resolver.blockList;
configuracion.resolver.blockList = [
  ...(Array.isArray(exclusionesPrevias) ? exclusionesPrevias : exclusionesPrevias ? [exclusionesPrevias] : []),
  /[/\\]\.respaldo-sdk52[/\\]/,
  /[/\\]\.actualizacion-sdk58[/\\]/,
  /[/\\]\.herramientas[/\\]/,
];
module.exports = configuracion;
