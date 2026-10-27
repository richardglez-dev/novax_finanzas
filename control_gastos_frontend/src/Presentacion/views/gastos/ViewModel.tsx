import { useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import * as Crypto from "expo-crypto";
import * as ImagePicker from "expo-image-picker";
import {
  Gasto,
  Imagen,
  ResultadoOCR,
} from "../../../Dominio/entidades/Finanzas";
import { operaciones } from "../../../Dominio/casosUsos/finanzas/OperacionesFinanzas";
import { usarFinanzas } from "../../context/ContextoFinanzas";
import {
  convertirImporte,
  editarImporte,
  fechaHoy,
} from "../../utilidades/importes";
export function usarGastoViewModel(id?: string) {
  const { categorias, actualizar } = usarFinanzas();
  const [gasto, setGasto] = useState<Gasto>({
      importe: "",
      moneda: "PYG",
      fecha: fechaHoy(),
      comercio: "",
      descripcion: "",
      categoria_id: 8,
      detalles: [],
    }),
    [imagen, setImagen] = useState<Imagen | null>(null),
    [ocr, setOcr] = useState<ResultadoOCR | null>(null),
    [cargando, setCargando] = useState(false),
    [error, setError] = useState(""),
    [guardado, setGuardado] = useState<string | null>(null),
    [revisado, setRevisado] = useState(false);
  const ocupado = useRef(false),
    clave = useRef(Crypto.randomUUID()),
    claveOcr = useRef(Crypto.randomUUID());
  useEffect(() => {
    if (id) {
      setCargando(true);
      operaciones
        .detalle(id)
        .then((g) => setGasto({ ...g, importe: editarImporte(g.importe) }))
        .catch((e) => setError(e.message))
        .finally(() => setCargando(false));
    }
  }, [id]);
  function cambiar<K extends keyof Gasto>(campo: K, valor: Gasto[K]) {
    setGasto((g) => ({ ...g, [campo]: valor }));
  }
  async function elegir(camara: boolean) {
    setError("");
    try {
      const permiso = camara
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted)
        throw new Error(
          "Habilite el permiso desde la configuración del teléfono.",
        );
      const opciones: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 1,
        allowsEditing: false,
      };
      const r = camara
        ? await ImagePicker.launchCameraAsync(opciones)
        : await ImagePicker.launchImageLibraryAsync(opciones);
      if (!r.canceled) {
        const a = r.assets[0];
        if (a.fileSize && a.fileSize > 8 * 1024 * 1024)
          throw new Error(
            "El ticket supera 8 MB. Seleccione una imagen más pequeña.",
          );
        setImagen(a);
        setOcr(null);
        setRevisado(false);
        claveOcr.current = Crypto.randomUUID();
      }
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function procesar() {
    if (!imagen || ocupado.current) return;
    ocupado.current = true;
    setCargando(true);
    setError("");
    try {
      const r = await operaciones.escanear(imagen, claveOcr.current);
      setOcr(r);
      setRevisado(false);
      if (r.resultado) {
        const d = r.resultado;
        setGasto((g) => ({
          ...g,
          importe: d.importe ? editarImporte(d.importe) : "",
          fecha: d.fecha || g.fecha,
          comercio: d.comercio || "",
          ruc: d.ruc,
          hora: d.hora,
          numero_ticket: d.numero_ticket,
          moneda: d.moneda,
          categoria_id:
            categorias.find((c) => c.slug === d.categoria_sugerida)?.id || 8,
          detalles: d.detalles,
          descuento: d.descuento || "0.00",
          impuesto: d.impuesto || "0.00",
        }));
      }
      if (r.error) setError(r.error);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      ocupado.current = false;
      setCargando(false);
    }
  }
  async function guardar(permitir = false) {
    if (ocupado.current) return;
    setError("");
    let importe: string;
    try {
      importe = convertirImporte(gasto.importe);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(gasto.fecha))
        throw new Error("Ingrese fecha AAAA-MM-DD.");
      if (ocr && !revisado)
        throw new Error("Revise el resultado y marque la confirmación.");
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    ocupado.current = true;
    setCargando(true);
    try {
      const r = await operaciones.guardar(
        {
          ...gasto,
          importe,
          ocr_id: ocr?.id,
          revisado,
          permitir_duplicado: permitir,
        },
        clave.current,
      );
      actualizar();
      setGuardado(r.id);
    } catch (e) {
      const err = e as Error & { codigo?: string };
      if (err.codigo === "TICKET_DUPLICADO")
        Alert.alert("Posible ticket duplicado", err.message, [
          { text: "Revisar", style: "cancel" },
          {
            text: "Registrar de todas formas",
            onPress: () => {
              void guardar(true);
            },
          },
        ]);
      else setError(err.message);
    } finally {
      ocupado.current = false;
      setCargando(false);
    }
  }
  return {
    gasto,
    cambiar,
    imagen,
    ocr,
    cargando,
    error,
    guardado,
    revisado,
    setRevisado,
    elegir,
    procesar,
    guardar,
    categorias,
  };
}
