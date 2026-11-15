export type Resultado = {
  estado: string;
  fechaAsignacion: Date;
  fechaCompletado: Date;
  pacienteId: string;
  testId: string;
  archivoCaptura?: string;
  archivoDibujo?: string;
  archivoDibujoPublicId?: string | null;
  archivoDibujoNombre?: string;
  observacionesIniciales?: string;
  captura_public_id?: string;
  tiempoTotalMs?: number | null;
  out_of_time?: boolean;
};
