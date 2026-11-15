import { useState } from "react";
import TestIntroModal from "../../Modal/TestIntro/TestIntroModal";
import TestTimer from "../helpers/TestTimer/TestTimer";
import { useTestEngine } from "../helpers/useTestEngine";
import { HOMBRE_BAJO_LA_LLUVIA_TEST } from "../../../data/tests/hombre_bajo_la_lluvia_test";
import BotonPersonalizado from "../../Boton/Boton";
import styles from "./TestHombreBajoLaLluvia.module.css";

type Props = {
  onFinish: (resultado: ResultadoHombreBajoLaLluvia) => void | Promise<void>;
  userId: string | number;
};

type ResultadoHombreBajoLaLluvia = {
  respuestas: never[];
  nivel: string;
  metodo: string;
  archivoDibujo: string;
  archivoDibujoPublicId: string | null;
  archivoDibujoNombre: string;
};

const CLOUD_NAME = "dni13rket";
const UPLOAD_PRESET = "joinsolution_bucket";

export default function TestHombreBajoLaLluvia({ onFinish, userId }: Props) {
  const [canStart, setCanStart] = useState(false);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const engine = useTestEngine({
    userId,
    testId: HOMBRE_BAJO_LA_LLUVIA_TEST.id,
    timeLimitMs: 30 * 60 * 1000,
    getResult: () => ({ archivoNombre: archivo?.name || "" }),
    onFinish,
  });

  const seleccionarArchivo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const seleccionado = event.target.files?.[0] || null;
    setError("");

    if (seleccionado && seleccionado.type !== "image/jpeg") {
      setArchivo(null);
      setError("Subí una imagen en formato JPEG (.jpg o .jpeg).");
      event.target.value = "";
      return;
    }

    setArchivo(seleccionado);
  };

  const subirArchivo = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData },
    );
    const data = await response.json();

    if (!response.ok || data.error || typeof data.secure_url !== "string") {
      throw new Error(data.error?.message || "No se pudo subir la imagen.");
    }

    return {
      url: data.secure_url as string,
      publicId: typeof data.public_id === "string" ? data.public_id : null,
    };
  };

  const finalizar = async () => {
    if (!archivo || engine.inputLocked || enviando) return;

    setEnviando(true);
    setError("");

    try {
      const imagen = await subirArchivo(archivo);
      await engine.submit({
        respuestas: [],
        nivel: "Evaluación gráfica",
        metodo: HOMBRE_BAJO_LA_LLUVIA_TEST.nombre,
        archivoDibujo: imagen.url,
        archivoDibujoPublicId: imagen.publicId,
        archivoDibujoNombre: archivo.name,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "No se pudo finalizar la evaluación. Intentá nuevamente.",
      );
      setEnviando(false);
    }
  };

  if (!engine.started) {
    return (
      <TestIntroModal
        nombre={HOMBRE_BAJO_LA_LLUVIA_TEST.nombre}
        descripcion="Antes de comenzar, prepará los materiales y leé las indicaciones."
        duracion="Hasta 30 minutos"
        canStart={canStart}
        onConsentChange={setCanStart}
        onStart={engine.start}
        startDisabled={!userId}
        instrucciones={[
          {
            titulo: "Tené a mano",
            texto: <p>Una hoja blanca, un lápiz negro con goma y un teléfono.</p>,
          },
          {
            titulo: "Dibujá",
            texto: <p>En la hoja vertical, dibujá lo que entiendas por “hombre bajo la lluvia”.</p>,
          },
          {
            titulo: "Al terminar",
            texto: <p>Sacale una foto clara al dibujo para subirla en la evaluación.</p>,
          },
        ]}
      />
    );
  }

  return (
    <main className={styles.page}>
      {engine.feedback}
      {engine.CameraComponent && <engine.CameraComponent />}
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>EVALUACIÓN GRÁFICA</span>
          <h1>{HOMBRE_BAJO_LA_LLUVIA_TEST.nombre}</h1>
          <p>
            No se evalúa si dibujás lindo o feo. No hay una forma correcta o
            incorrecta de hacerlo: trabajá con tranquilidad y a tu manera.
          </p>
        </div>
        <TestTimer minutes={engine.minutes} seconds={engine.seconds} />
      </header>

      <div className={styles.content}>
        <section className={styles.card}>
          <span className={styles.sectionLabel}>Durante la actividad</span>
          <h2>Una consigna simple</h2>
          <p>
            Usá una hoja en posición vertical y dibujá una persona bajo la
            lluvia. Podés decidir libremente qué elementos incluir.
          </p>
          <p>
            Si tenés dudas, no te preocupes: hacé la representación que te
            resulte más natural. Cuando termines, podés ponerle un nombre y una
            edad a la persona y escribir una breve historia sobre la escena.
          </p>
        </section>

        <section className={styles.card}>
          <div className={styles.upload}>
            <span className={styles.sectionLabel}>Al finalizar</span>
            <h2>Subí una foto clara del dibujo</h2>
            <p>
              Asegurate de que se vea toda la hoja, con buena luz y sin
              reflejos. Solo se aceptan imágenes JPEG.
            </p>
            <label htmlFor="hombre-bajo-la-lluvia-file">
              Foto del dibujo (.jpg o .jpeg)
            </label>
            <input
              id="hombre-bajo-la-lluvia-file"
              type="file"
              accept=".jpg,.jpeg,image/jpeg"
              onChange={seleccionarArchivo}
              disabled={engine.inputLocked || enviando}
            />
            {archivo && <span className={styles.message}>{archivo.name}</span>}
            {error && <span className={styles.error} role="alert">{error}</span>}
            <BotonPersonalizado
              variant="primary"
              onClick={() => void finalizar()}
              disabled={!archivo || engine.inputLocked || enviando}
            >
              {enviando ? "Subiendo y guardando…" : "Finalizar evaluación"}
            </BotonPersonalizado>
          </div>
        </section>
      </div>
    </main>
  );
}
