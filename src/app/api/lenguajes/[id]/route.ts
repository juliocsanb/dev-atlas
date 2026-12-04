// TODO: Implementar durante la clase el método PUT con autenticación y autorización.
export async function PUT(
  request: Request,
  context: RouteContext<"/api/lenguajes/[id]">,
) {
  void request;
  void context;
  return Response.json(
    { mensaje: "La actualización de lenguajes se implementará durante la clase." },
    { status: 501 },
  );
}
