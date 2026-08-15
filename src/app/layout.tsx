import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://miguelacm.es/tools/audio-converter";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Conversor de Audio Online Gratis — MP3, WAV, OGG, FLAC, M4A, Opus",
    template: "%s | Audio Converter",
  },
  description:
    "Convierte archivos de audio entre MP3, WAV, OGG, FLAC, M4A y Opus directamente en tu navegador, con control de bitrate para formatos con pérdida. Sin subir nada a ningún servidor.",
  keywords: [
    "conversor de audio online gratis",
    "convertir mp3 a wav online",
    "audio converter gratis",
    "convertir wav a mp3 online",
    "flac to mp3 online",
    "convertir audio a opus",
  ],
  authors: [{ name: "Miguel Ángel Colorado Marin", url: "https://miguelacm.es" }],
  creator: "Miguel Ángel Colorado Marin",
  openGraph: {
    title: "Conversor de Audio Online Gratis — MP3, WAV, OGG, FLAC, M4A, Opus",
    description:
      "Convierte tu audio entre 6 formatos distintos con control de bitrate, todo en el navegador. Por MACM.",
    url: SITE_URL,
    siteName: "Audio Converter — MACM",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Conversor de Audio Online Gratis — MP3, WAV, OGG, FLAC, M4A, Opus",
    description: "Conversor de audio MP3/WAV/OGG/FLAC/M4A/Opus en el navegador. Por MACM · miguelacm.es",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="author" href="https://miguelacm.es" />
        <meta name="author" content="Miguel Ángel Colorado Marin" />
        <meta name="copyright" content="Miguel Ángel Colorado Marin — miguelacm.es" />
      </head>
      <body className="antialiased">
        {children}
        <footer className="pb-8 text-center text-xs text-text-muted/40">
          ⚡ por{" "}
          <a
            href="https://miguelacm.es"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline"
          >
            MACM · miguelacm.es
          </a>
          {" · "}
          <a
            href="https://github.com/m-a-c-m/AudioConverter"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline"
          >
            Código abierto
          </a>
        </footer>
      </body>
    </html>
  );
}
