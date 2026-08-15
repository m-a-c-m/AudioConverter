import AudioConverter from "@/components/AudioConverter";
import { MdSwapHoriz } from "react-icons/md";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://miguelacm.es/tools/audio-converter";
const EMBED_URL = process.env.NEXT_PUBLIC_EMBED_URL || "https://miguelacm.es/embed/audio-converter";

export const metadata = {
  title: "Conversor de Audio Online Gratis — MP3, WAV, OGG, FLAC, M4A, Opus",
  description:
    "Convierte archivos de audio entre MP3, WAV, OGG, FLAC, M4A y Opus directamente en tu navegador, con control de bitrate para formatos con pérdida. Sin subir nada a ningún servidor.",
  alternates: { canonical: SITE_URL },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Conversor de Audio Online Gratis — MP3, WAV, OGG, FLAC, M4A, Opus",
  url: SITE_URL,
  description:
    "Convierte archivos de audio entre MP3, WAV, OGG, FLAC, M4A y Opus directamente en tu navegador, con control de bitrate para formatos con pérdida. Sin subir nada a ningún servidor.",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  inLanguage: "es-ES",
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  author: {
    "@type": "Person",
    name: "Miguel Ángel Colorado Marin",
    url: "https://miguelacm.es",
  },
  featureList: [
    "Conversión entre MP3, WAV, OGG, FLAC, M4A y Opus",
    "Control de bitrate en formatos con pérdida",
    "Procesamiento con FFmpeg.wasm en el navegador",
    "Sin límite artificial de tamaño",
    "Sin registro",
    "Código abierto",
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="min-h-screen px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm text-primary">
              <MdSwapHoriz className="text-base" />
              Herramienta gratuita · Código abierto
            </div>
            <h1 className="mb-3 text-4xl font-bold text-white md:text-5xl">
              Conversor de Audio
            </h1>
            <p className="mb-2 text-lg text-text-muted">
              Convierte tu audio entre MP3, WAV, OGG, FLAC, M4A y Opus, directamente en el navegador.
            </p>
            <p className="text-sm text-text-muted/60">
              Hecho por{" "}
              <a
                href="https://miguelacm.es"
                target="_blank"
                rel="noopener noreferrer"
                className="gradient-text font-medium hover:opacity-80 transition-opacity"
              >
                MACM
              </a>{" "}
              · Sin registro · Sin anuncios · 100% en el navegador
            </p>
          </div>

          <div className="glass rounded-2xl border border-border/20 p-6 md:p-8">
            <AudioConverter />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                icon: "🔄",
                title: "6 formatos de salida",
                desc: "MP3, WAV, OGG, FLAC, M4A y Opus, cubriendo los formatos más usados en música, voz y web.",
              },
              {
                icon: "🎚️",
                title: "Control de bitrate",
                desc: "Ajusta el bitrate en los formatos con pérdida (MP3, OGG, M4A, Opus) para equilibrar calidad y tamaño.",
              },
              {
                icon: "🔒",
                title: "100% privado",
                desc: "La conversión ocurre con FFmpeg.wasm directamente en tu navegador, sin subir el archivo a ningún sitio.",
              },
            ].map((item) => (
              <div
                key={item.icon}
                className="glass rounded-xl border border-border/15 p-5"
              >
                <span className="mb-3 block text-2xl">{item.icon}</span>
                <h3 className="mb-1 font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-border/20 bg-white/3 p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">
              Cómo convertir un archivo de audio
            </h2>
            <ol className="space-y-3">
              {[
                { n: 1, text: "Sube el archivo de audio que quieres convertir." },
                { n: 2, text: "Elige el formato de salida: MP3, WAV, OGG, FLAC, M4A u Opus." },
                { n: 3, text: "Ajusta el bitrate si el formato elegido lo permite." },
                { n: 4, text: "Convierte y descarga el archivo resultante." },
              ].map((step) => (
                <li key={step.n} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                    {step.n}
                  </span>
                  <p className="text-sm text-text-muted leading-relaxed">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-8 space-y-4">
            <h2 className="text-lg font-semibold text-white">Preguntas frecuentes</h2>
            {[
              {
                q: "¿Qué formato de audio debería elegir?",
                a: "MP3 es el más compatible universalmente. WAV y FLAC son sin pérdida (mejor calidad, más peso). Opus ofrece la mejor relación calidad/tamaño para voz y streaming moderno.",
              },
              {
                q: "¿Por qué WAV y FLAC no tienen control de bitrate?",
                a: "Son formatos sin pérdida (lossless): no comprimen descartando información, así que el concepto de bitrate ajustable no se aplica a ellos.",
              },
              {
                q: "¿Cuánto tarda la conversión?",
                a: "Depende del tamaño del archivo y la potencia de tu dispositivo, ya que todo el procesamiento ocurre localmente en tu navegador con WebAssembly, no en un servidor remoto.",
              },
              {
                q: "¿Se sube mi archivo a un servidor externo?",
                a: "No, la conversión se realiza completamente en tu navegador. El archivo nunca sale de tu dispositivo.",
              },
              {
                q: "¿Hay algún límite de tamaño de archivo?",
                a: "No hay ningún límite artificial impuesto por la herramienta.",
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-border/20 bg-white/3 p-5"
              >
                <h3 className="mb-2 font-medium text-white">{item.q}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-border/20 bg-white/3 p-6">
            <h2 className="mb-2 font-semibold text-white">
              Integra el conversor de audio en tu web
            </h2>
            <p className="mb-4 text-sm text-text-muted">
              Puedes embeber este conversor en cualquier web con un simple iframe.
            </p>
            <div className="mb-3 rounded-lg bg-black/40 p-3">
              <p className="mb-1 text-xs text-text-muted/60">Iframe (integración directa):</p>
              <code className="text-xs text-green-400 break-all">
                {`<iframe src="${EMBED_URL}" width="100%" height="700" style="border:none;border-radius:12px;" title="Conversor de Audio Online Gratis — MP3, WAV, OGG, FLAC, M4A, Opus — miguelacm.es" loading="lazy"></iframe>`}
              </code>
            </div>
            <div className="rounded-lg bg-black/40 p-3">
              <p className="mb-1 text-xs text-text-muted/60">
                Enlace con atribución (recomendado para backlink):
              </p>
              <code className="text-xs text-green-400 break-all">
                {`<a href="${SITE_URL}" target="_blank" rel="noopener">Conversor de audio gratis por MACM</a>`}
              </code>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
