import Link from "next/link"
import { ArrowDownRight, ArrowRight, FileSearch, Fingerprint, Globe2, MapPin, Scale } from "lucide-react"
import { CtaPair, Headline, heroProof } from "@/components/hero-parts"

const findings = [
  { icon: MapPin, label: "Geschäftsadresse", title: "UK-Limited", detail: "Die Geschäftsadresse gehörte zu einer benachbarten Kanzlei statt zu einem eigenen Betrieb." },
  { icon: Globe2, label: "Verflechtungen", title: "Dubai", detail: "Bei Geschäftsbeziehungen nach Dubai blieben Finanzströme nicht nachvollziehbar." },
  { icon: Scale, label: "Rechtliche Einordnung", title: "Meldepflicht", detail: "Nach Konsultation mit Fachanwälten wurde eine Meldepflicht identifiziert." },
]

/** Homepage concept: an editorial case file, using only the existing anonymized case study. */
export function CaseFileHero() {
  return (
    <section aria-labelledby="case-file-hero" className="relative isolate z-10 overflow-hidden bg-[#101314] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_22%,rgba(194,177,109,0.12),transparent_58%)]" />
      <div aria-hidden="true" className="noir-grain pointer-events-none absolute inset-0 opacity-10 mix-blend-screen" />
      <div className="container relative mx-auto grid min-h-[calc(100svh-8rem)] items-center gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.85fr)] lg:gap-16 lg:px-8">
        <div className="min-w-0">
          <div className="mb-6 flex items-center gap-3 text-sm text-brass">
            <Fingerprint className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Wirtschaftsermittlungen · bundesweit</span>
          </div>
          <div id="case-file-hero">
            <Headline />
          </div>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-300">
            Wir klären, was hinter einem Verdacht steckt – diskret, nachvollziehbar und mit belastbaren Fakten für Ihre nächste Entscheidung.
          </p>
          <CtaPair className="mt-8" />
        </div>

        <article className="relative min-w-0 rounded-sm bg-[#e8e4d8] p-5 text-[#222627] shadow-[0_24px_70px_rgba(0,0,0,.4)] sm:p-8 lg:my-8" aria-labelledby="case-file-title">
          <div className="flex items-start justify-between gap-4 border-b border-[#262b2c]/25 pb-5">
            <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wide text-[#4c5451]">
              <FileSearch className="h-5 w-5 shrink-0" aria-hidden="true" /> Anonymisierte Fallstudie
            </div>
            <span className="shrink-0 rounded-sm border border-[#58624c]/40 px-2 py-1 font-mono text-[10px] uppercase tracking-wide text-[#45533e]">Due Diligence</span>
          </div>
          <h2 id="case-file-title" className="mt-6 max-w-md font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Auf dem Papier wirkte alles in Ordnung.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4c5451] sm:text-base">Ein Finanzdienstleister wollte einen Geschäftspartner prüfen. Die Due Diligence führte zu einer ganz anderen Frage.</p>
          <p className="mt-7 border-b border-[#262b2c]/25 pb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#4c5451]">Die Spuren</p>
          <div className="divide-y divide-[#262b2c]/20">
            {findings.map(({ icon: Icon, label, title, detail }) => (
              <details key={title} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#869087]/40 bg-white/40">
                    <Icon className="h-4 w-4 text-[#46554e]" aria-hidden="true" />
                  </div>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-[#545d58]">{label}</span>
                    <span className="block font-medium">{title}</span>
                  </span>
                  <ArrowDownRight className="h-4 w-4 shrink-0 text-[#59615b] transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-2 pl-[52px] text-sm leading-relaxed text-[#4c5451]">{detail}</p>
              </details>
            ))}
          </div>
          <div className="mt-3 border-t-2 border-[#48554c] pt-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#52604f]">Ergebnis</p>
            <p className="mt-2 font-serif text-xl font-semibold">Aus einer Marktrecherche wurde eine Behördenmeldung.</p>
            <Link href="#fallakte" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#303f36] underline underline-offset-4 hover:text-[#101a14]">
              Die Fallstudie lesen <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>
      <ul className="relative mx-auto grid max-w-screen-xl grid-cols-2 gap-4 border-t border-white/10 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:px-8">
        {heroProof.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-start gap-2 text-xs leading-relaxed text-gray-300 sm:text-sm">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brass" aria-hidden="true" /> {label}
          </li>
        ))}
      </ul>
    </section>
  )
}
