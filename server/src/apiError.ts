/**
 * Error de negocio con un status HTTP explícito.
 * Quien conoce la regla decide el status; el controlador solo lo propaga.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ApiError";
  }
}
