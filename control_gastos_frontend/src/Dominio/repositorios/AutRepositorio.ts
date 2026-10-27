import { Usuario } from "../entidades/Finanzas";
export interface AutRepositorio {
  login(correo: string, contrasenha: string): Promise<Usuario>;
  registro(
    nombre: string,
    correo: string,
    contrasenha: string,
  ): Promise<Usuario>;
}
