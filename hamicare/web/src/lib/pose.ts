// Detector de pose para o contador de movimentos. Tudo roda no celular (WebAssembly + o modelo
// "pose landmarker lite" do MediaPipe, licença Apache-2.0), com os arquivos servidos pelo próprio app
// em /pose/: nenhuma imagem e nenhum script de terceiros entram ou saem.
// O código do MediaPipe só é baixado quando a pessoa abre o contador (fica fora do app principal).
import type { Pt } from '../logic/reps';
import { claudeRuntime } from './platform';

export interface PoseDetector {
  detect(video: HTMLVideoElement, now: number): Pt[] | null;
  close(): void;
}

const base = () => new URL('pose/', document.baseURI).href;
// A página de teste publicada no Claude só serve alguns tipos de arquivo; lá o modelo vai com
// extensão .wasm (o conteúdo é o mesmo .task, lido como bytes).
const modelFile = () => (claudeRuntime() ? 'pose_landmarker_lite.task.wasm' : 'pose_landmarker_lite.task');

let loading: Promise<PoseDetector> | null = null;

/** Carrega o detector (uma vez só). Tenta a placa de vídeo; se não der, usa o processador. */
export function loadPose(): Promise<PoseDetector> {
  loading ??= (async () => {
    const { PoseLandmarker } = await import('@mediapipe/tasks-vision');
    const fileset = { wasmLoaderPath: `${base()}vision_wasm_internal.js`, wasmBinaryPath: `${base()}vision_wasm_internal.wasm` };
    const make = (delegate: 'GPU' | 'CPU') =>
      PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: `${base()}${modelFile()}`, delegate },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    const lm = await make('GPU').catch(() => make('CPU'));
    let lastTs = 0;
    const detector: PoseDetector = {
      detect(video, now) {
        if (video.readyState < 2 || !video.videoWidth) return null;
        // O detector exige horário sempre crescente.
        const ts = Math.max(now, lastTs + 1);
        lastTs = ts;
        const r = lm.detectForVideo(video, ts);
        return (r.landmarks?.[0] as Pt[] | undefined) ?? null;
      },
      close() {
        lm.close();
        loading = null;
      },
    };
    return detector;
  })().catch((e) => {
    loading = null;
    throw e;
  });
  return loading;
}

/** Ligações entre os pontos para desenhar o "esqueleto" por cima do vídeo. */
export const BONES: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [24, 26], [26, 28],
];
