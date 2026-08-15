"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  FiUpload, FiDownload, FiRefreshCw, FiAlertTriangle,
} from "react-icons/fi";
import { MdAudiotrack, MdSwapHoriz } from "react-icons/md";
import { useFFmpeg } from "@/hooks/useFFmpeg";

interface Props { locale?: string; }

type OutFormat = "mp3" | "wav" | "ogg" | "flac" | "m4a" | "opus";

const FORMAT_LABEL: Record<OutFormat, string> = {
  mp3: "MP3", wav: "WAV", ogg: "OGG", flac: "FLAC", m4a: "M4A (AAC)", opus: "Opus (WebM)",
};

const MIME_MAP: Record<OutFormat, string> = {
  mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg",
  flac: "audio/flac", m4a: "audio/mp4", opus: "audio/webm",
};

// Bitrate control only makes sense for lossy formats — WAV and FLAC are
// lossless, so exposing a bitrate slider for them would just be ignored by
// FFmpeg and confuse the user.
const SUPPORTS_BITRATE: Record<OutFormat, boolean> = {
  mp3: true, wav: false, ogg: true, flac: false, m4a: true, opus: true,
};

function buildArgs(inputName: string, outFormat: OutFormat, bitrate: number): { args: string[]; outputFile: string } {
  const outputFile = outFormat === "opus" ? "output.webm" : `output.${outFormat}`;
  const codecArgs: Record<OutFormat, string[]> = {
    mp3: ["-acodec", "libmp3lame", "-b:a", `${bitrate}k`],
    wav: ["-acodec", "pcm_s16le"],
    ogg: ["-acodec", "libvorbis", "-b:a", `${bitrate}k`],
    flac: ["-acodec", "flac"],
    m4a: ["-acodec", "aac", "-b:a", `${bitrate}k`],
    opus: ["-acodec", "libopus", "-b:a", `${bitrate}k`],
  };
  return { args: ["-i", inputName, "-vn", ...codecArgs[outFormat], outputFile], outputFile };
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default function AudioConverter({ locale = "es" }: Props) {
  const isEs = locale === "es";

  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const audioUrlRef = useRef("");

  const { ffmpegRef, ffmpegLoaded, loadFFmpeg, progress } = useFFmpeg(isEs);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [outFormat, setOutFormat] = useState<OutFormat>("mp3");
  const [bitrate, setBitrate] = useState(192);

  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);
  const [resultSize, setResultSize] = useState(0);
  const [resultName, setResultName] = useState("");

  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  const setAudioUrlSafe = (url: string) => {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = url;
    setAudioUrl(url);
  };

  const setResultUrlSafe = (url: string | null) => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = url;
    setResultUrl(url);
  };

  // No hard size cap — the real limit is what the user's own device can
  // process, not an arbitrary number.
  const loadFile = useCallback((f: File) => {
    setError(null);
    setResultUrlSafe(null);
    setResultSize(0);
    setResultName("");
    setAudioUrlSafe(URL.createObjectURL(f));
    setFile(f);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) loadFile(f);
    e.target.value = "";
  }, [loadFile]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) loadFile(f);
  }, [loadFile]);

  const resetFile = useCallback(() => {
    setFile(null);
    setAudioUrlSafe("");
    setResultUrlSafe(null);
    setError(null);
  }, []);

  const convert = useCallback(async () => {
    if (!file) return;

    setError(null);
    setResultUrlSafe(null);
    setProcessing(true);

    try {
      if (!ffmpegLoaded) await loadFFmpeg();
      const ff = ffmpegRef.current!;
      const { fetchFile } = await import("@ffmpeg/util");

      const inExt = (file.name.split(".").pop() || "bin").toLowerCase();
      const inputName = `input.${inExt}`;
      await ff.writeFile(inputName, await fetchFile(file));

      const { args, outputFile } = buildArgs(inputName, outFormat, bitrate);
      await ff.exec(args);

      const data = await ff.readFile(outputFile) as unknown as Uint8Array<ArrayBuffer>;
      const blob = new Blob([data], { type: MIME_MAP[outFormat] });
      const url = URL.createObjectURL(blob);
      setResultUrlSafe(url);
      setResultSize(data.byteLength);
      const baseName = file.name.replace(/\.[^.]+$/, "");
      setResultName(`${baseName}.${outputFile.split(".").pop()}`);

      try { await ff.deleteFile(inputName); } catch { /* ignore */ }
      try { await ff.deleteFile(outputFile); } catch { /* ignore */ }
    } catch (e) {
      console.error("Audio convert error:", e);
      setError(
        isEs
          ? "Error durante la conversión. Comprueba que el formato de origen es compatible."
          : "Conversion error. Check the source format is supported."
      );
    } finally {
      setProcessing(false);
    }
  }, [file, outFormat, bitrate, ffmpegLoaded, loadFFmpeg, ffmpegRef, isEs]);

  const btnToggle = (active: boolean) =>
    `rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? "border-primary/50 bg-primary/10 text-primary"
        : "border-border/30 bg-surface/60 text-text-muted hover:text-text"
    }`;

  if (!file) {
    return (
      <div className="space-y-4">
        <div
          className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border/40 bg-surface/40 p-10 transition-colors hover:border-primary/50 hover:bg-primary/5"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => document.getElementById("acv-file-input")?.click()}
        >
          <MdAudiotrack className="text-6xl text-primary/40" />
          <div className="text-center">
            <p className="text-base font-medium text-text-muted">
              {isEs ? "Arrastra tu audio aquí o haz clic para seleccionar" : "Drag your audio here or click to select"}
            </p>
            <p className="mt-1.5 text-sm text-text-muted/50">
              MP3, WAV, OGG, FLAC, M4A, AAC, Opus {" · "} {isEs ? "sin límite de tamaño artificial" : "no artificial size limit"}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-5 py-2.5 text-sm font-semibold text-primary">
            <FiUpload className="text-base" />
            {isEs ? "Seleccionar audio" : "Select audio"}
          </div>
          <input id="acv-file-input" type="file" accept="audio/*" className="hidden" onChange={handleFileInput} />
        </div>
        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <FiAlertTriangle className="shrink-0" />
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-xl border border-border/20 bg-surface/30 p-4">
        <audio src={audioUrl} controls className="w-full" />
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{file.name}</p>
            <p className="mt-1 text-sm text-text-muted">{formatBytes(file.size)}</p>
          </div>
          <button
            onClick={resetFile}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-border/30 bg-surface/60 px-4 py-2 text-sm text-text-muted transition-colors hover:border-border/60 hover:text-text"
          >
            <FiRefreshCw className="text-sm" />
            {isEs ? "Cambiar audio" : "Change audio"}
          </button>
        </div>
      </div>

      <div className="space-y-5 rounded-xl border border-border/20 bg-surface/30 p-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-text-muted">{isEs ? "Formato de salida" : "Output format"}</label>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(FORMAT_LABEL) as OutFormat[]).map((f) => (
              <button key={f} onClick={() => setOutFormat(f)} className={btnToggle(outFormat === f)}>
                {FORMAT_LABEL[f]}
              </button>
            ))}
          </div>
        </div>

        {SUPPORTS_BITRATE[outFormat] && (
          <div>
            <label className="mb-2 block text-sm font-medium text-text-muted">
              {isEs ? "Calidad (bitrate)" : "Quality (bitrate)"}: {bitrate} kbps
            </label>
            <div className="flex flex-wrap gap-2">
              {[128, 192, 256, 320].map((b) => (
                <button key={b} onClick={() => setBitrate(b)} className={btnToggle(bitrate === b)}>
                  {b} kbps
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={convert}
          disabled={processing}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
        >
          {processing ? (
            <>{isEs ? `Convirtiendo… ${progress}%` : `Converting… ${progress}%`}</>
          ) : (
            <><MdSwapHoriz /> {isEs ? `Convertir a ${FORMAT_LABEL[outFormat]}` : `Convert to ${FORMAT_LABEL[outFormat]}`}</>
          )}
        </button>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <FiAlertTriangle className="shrink-0" />
            {error}
          </div>
        )}
      </div>

      {resultUrl && (
        <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-5">
          <p className="text-sm font-semibold text-primary">{isEs ? "Listo" : "Done"}</p>
          <audio src={resultUrl} controls className="w-full" />
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-muted">{formatBytes(resultSize)}</p>
            <a
              href={resultUrl}
              download={resultName}
              className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              <FiDownload /> {isEs ? "Descargar" : "Download"}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
