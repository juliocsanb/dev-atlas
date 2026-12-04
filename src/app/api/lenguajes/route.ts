import { adminDb } from "@/lib/firebase-admin";
import { autorizar, errorApi, leerDatos } from "@/lib/lenguajes-api";

export async function POST(request: Request) {
  const rechazo = await autorizar(request);
  if (rechazo) return rechazo;

  const datos = await leerDatos(request);
  if (!datos) return errorApi("Datos invalidos.", 400);

  try {
    const documento = await adminDb.collection("lenguajes").add(datos);
    return Response.json({ ...datos, id: documento.id }, { status: 201 });
  } catch (error) {
    console.error("Error al crear lenguaje: ", error);
    return errorApi("No se pudo crear el lenguaje.", 500);
  }
}

export async function GET() {
  try {
    const snapshot = await adminDb.collection("lenguajes").get();
    const lenguajes = snapshot.docs.map((documento) => ({
      ...documento.data(),
      id: documento.id,
    }));
    return Response.json(lenguajes, {
      status: 200,
    });
  } catch (error) {
    console.error("Error al consultar lenguajes: ", error);
    return Response.json(
      { mensaje: "No se pudieron obtener los lenguajes." },
      { status: 500 },
    );
  }
}
