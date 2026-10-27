import axios from "axios";
import { SesionLocal } from "../../local/SesionLocal";
export class ErrorApi extends Error {
  constructor(
    message: string,
    public codigo?: string,
  ) {
    super(message);
  }
}
export const ApiGastos = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 110000,
});
let alExpirar: () => void = () => {};
export const establecerAlExpirar = (fn: () => void) => {
  alExpirar = fn;
};
ApiGastos.interceptors.request.use(async (c) => {
  if (!process.env.EXPO_PUBLIC_API_URL)
    throw new Error("Configure EXPO_PUBLIC_API_URL antes de iniciar.");
  const u = await SesionLocal.obtener();
  if (u) c.headers.Authorization = u.session_token;
  return c;
});
ApiGastos.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401 && !e.config?.url?.includes("/usuarios/"))
      alExpirar();
    return Promise.reject(
      new ErrorApi(
        e.response?.data?.message ||
          e.message ||
          "No se pudo conectar con el servidor.",
        e.response?.data?.codigo,
      ),
    );
  },
);
export async function datos<T>(p: Promise<{ data: { data: T } }>): Promise<T> {
  return (await p).data.data;
}
