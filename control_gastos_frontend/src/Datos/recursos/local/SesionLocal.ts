import * as SecureStore from "expo-secure-store";
import { Usuario } from "../../../Dominio/entidades/Finanzas";
export const SesionLocal = {
  async obtener(): Promise<Usuario | null> {
    const s = await SecureStore.getItemAsync("usuario");
    return s ? JSON.parse(s) : null;
  },
  async guardar(u: Usuario) {
    await SecureStore.setItemAsync("usuario", JSON.stringify(u));
  },
  async eliminar() {
    await SecureStore.deleteItemAsync("usuario");
  },
};
