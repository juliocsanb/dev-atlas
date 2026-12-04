import { adminDb } from "@/lib/firebase-admin";

// TODO: Implementar aquí el método POST durante la clase.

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
