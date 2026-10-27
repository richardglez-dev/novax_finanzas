import { AutRepositorio } from "../../Dominio/repositorios/AutRepositorio";
import { Usuario } from "../../Dominio/entidades/Finanzas";
import { ApiGastos, datos } from "../recursos/remoto/api/ApiGastos";
export class AutRepositorioImp implements AutRepositorio {
  login(correo: string, contrasenha: string) {
    return datos<Usuario>(
      ApiGastos.post("/usuarios/login", { correo, contrasenha }),
    );
  }
  registro(nombre: string, correo: string, contrasenha: string) {
    return datos<Usuario>(
      ApiGastos.post("/usuarios/registro", { nombre, correo, contrasenha }),
    );
  }
}
