export class RefugioError extends Error {
    constructor(
        mensaje: string,
        public readonly tipo: "VALIDACION" | "NO_ENCONTRADO"
    ) {
        super(mensaje);
        this.name = "RefugioError";
    }
}