import { firebaseAuth } from "@/lib/firebaseConfig";
import { getIdToken } from "firebase/auth";

export const categoriasLenguaje = [
  "Propósito general",
  "Desarrollo web",
  "Programación de sistemas",
  "Desarrollo móvil",
  "Ciencia de datos",
  "Scripting y automatización",
  "Bases de datos",
  "Otros",
];

export type DatosNuevoLenguaje = {
  nombre: string;
  creador: string;
  anio: number;
  categoria: string;
};

export type Lenguaje = Omit<DatosNuevoLenguaje, "categoria"> & {
  id: string;
  categoria?: string;
};

async function enviarLenguaje(
  url: string,
  metodo: "POST" | "PUT",
  datos: DatosNuevoLenguaje,
): Promise<void> {
  const usuario = firebaseAuth.currentUser;
  if (!usuario) throw new Error("Inicia sesion nuevamente.");
  const token = await getIdToken(usuario);
  const response = await fetch(url, {
    method: metodo,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Baerer ${token}`,
    },
    body: JSON.stringify(datos),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      typeof error?.mensaje === "string"
        ? error.mensaje
        : "No se pudo guardar el lenguaje.",
    );
  }
}

export async function crearLenguaje(datos: DatosNuevoLenguaje): Promise<void> {
  await enviarLenguaje("api/lenguajes", "POST", datos);
}

export async function actualizarLenguaje(
  id: string,
  datos: DatosNuevoLenguaje,
): Promise<void> {
  // TODO: Implementar durante la clase la solicitud autenticada a PUT /api/lenguajes/[id].
  void id;
  void datos;
  throw new Error(
    "La actualización de lenguajes se implementará durante la clase.",
  );
}
