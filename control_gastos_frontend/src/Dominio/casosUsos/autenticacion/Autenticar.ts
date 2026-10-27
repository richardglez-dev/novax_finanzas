import { AutRepositorioImp } from "../../../Datos/repositorios/AutRepositorio";
const repositorio = new AutRepositorioImp();
export const loginCasoUso = (correo: string, contrasenha: string) =>
  repositorio.login(correo, contrasenha);
export const registroCasoUso = (
  nombre: string,
  correo: string,
  contrasenha: string,
) => repositorio.registro(nombre, correo, contrasenha);
