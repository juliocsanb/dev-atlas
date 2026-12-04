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

export async function crearLenguaje(datos: DatosNuevoLenguaje): Promise<void> {
  // TODO: Implementar durante la clase la solicitud autenticada a POST /api/lenguajes.
  void datos;
  throw new Error("El registro de lenguajes se implementará durante la clase.");
}

export async function actualizarLenguaje(id: string, datos: DatosNuevoLenguaje): Promise<void> {
  // TODO: Implementar durante la clase la solicitud autenticada a PUT /api/lenguajes/[id].
  void id;
  void datos;
  throw new Error("La actualización de lenguajes se implementará durante la clase.");
}
