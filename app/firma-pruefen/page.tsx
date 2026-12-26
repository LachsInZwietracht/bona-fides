import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { StickyCta } from "@/components/sticky-cta"
import { siteConfig } from "@/lib/site-config"
import { Landing } from "./landing"
import { questions } from "./questions"
import "./landing.css"

const url = `${siteConfig.url}/firma-pruefen`
const description =
  "Firma prüfen lassen, bevor Sie unterschreiben oder anzahlen: Wem gehört sie, und wer entscheidet? Schriftlicher Bericht zum Festpreis, jede Aussage mit Quelle."

export const metadata: Metadata = {
  title: "Firma prüfen lassen: Wer steckt dahinter?",
  description,
  alternates: { canonical: "/firma-pruefen" },
  openGraph: {
    title: "Wer steckt hinter dieser Firma?",
    description,
    url: "/firma-pruefen",
    siteName: siteConfig.name,
    locale: "de_DE",
    type: "website",
  },
}

export default function FirmaPruefenPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: "Firma prüfen lassen",
        serviceType: "Prüfung von Unternehmen und Geschäftspartnern",
        description,
        url,
        areaServed: { "@type": "Country", name: "Deutschland" },
        provider: { "@id": `${siteConfig.url}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#fragen`,
        mainEntity: questions.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: `${item.short} ${item.long}` },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Start", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Firma prüfen", item: url },
        ],
      },
    ],
  }

  return (
    <div className="bg-black">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header dark />
      <main>
        <Landing />
      </main>
      <Footer contactHref="#contact" />
      <StickyCta contactHref="#contact" />
    </div>
  )
}
