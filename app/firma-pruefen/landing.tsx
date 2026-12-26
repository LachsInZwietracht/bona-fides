"use client"

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { siteConfig } from "@/lib/site-config"
import { questions } from "./questions"
import { SampleReport } from "./sample-report"

const reasons = [
  "Vertrag oder Anzahlung",
  "Beteiligung oder Kauf",
  "Forderung oder Klage",
  "Laufende Geschäftsbeziehung",
  "Anderer Anlass",
]
const deadlines = [
  { value: "days", label: "In den nächsten Tagen" },
  { value: "weeks", label: "In den nächsten Wochen" },
  { value: "orientation", label: "Noch offen" },
]
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Der gebundene Bericht. Der Firmenname erscheint geprägt auf dem Einband. */
function Volume({ company }: { company: string }) {
  const title = `${company.trim() || "dieser Firma"}?`
  const longest = Math.max(...title.split(/[\s-]+/).map((word) => word.length))
  const fit = Math.max(0.46, Math.min(1, 12.5 / longest, Math.sqrt(34 / title.length)))
  return (
    <div className="stage" aria-hidden="true">
      <div className={company ? "vol stamp" : "vol"} style={{ "--fit": fit.toFixed(3) } as CSSProperties}>
        <div className="shade" />
        <div className="back" />
        <div className="edge" />
        <div className="front">
          <div className="foil">
            <b>BONA FIDES</b>
            <p className="q">
              Wer steckt hinter{" "}
              <i key={title} style={{ hyphens: longest > 14 ? "auto" : "manual" }}>
                {title}
              </i>
            </p>
            <small>
              <span>Vertraulicher Bericht</span>
            </small>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Landing() {
  const root = useRef<HTMLDivElement>(null)
  const [company, setCompany] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [errors, setErrors] = useState<{ name?: boolean; email?: boolean; consent?: boolean; company?: boolean }>({})
  const result = useRef<HTMLDivElement>(null)

  /* Erscheinen beim Scrollen, dazu Licht auf Leinen und Folie nach der Maus */
  useEffect(() => {
    const page = root.current
    if (!page) return
    page.classList.add("js")
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add("on")
          observer.unobserve(entry.target)
        }),
      { rootMargin: "0px 0px -14% 0px" },
    )
    page.querySelectorAll(".rise,.lv").forEach((node) => observer.observe(node))

    let frame = 0
    const light = (event: PointerEvent) => {
      if (frame) return
      const x = event.clientX / window.innerWidth
      const y = event.clientY / window.innerHeight
      frame = requestAnimationFrame(() => {
        frame = 0
        const set = (name: string, value: string) => page.style.setProperty(name, value)
        set("--ry", `${-31 + x * 11}deg`)
        set("--rx", `${10 - y * 7}deg`)
        set("--gl", `${22 + x * 46}%`)
        set("--lx", `${10 + x * 60}%`)
        set("--ly", `${y * 50}%`)
      })
    }
    const moves =
      window.matchMedia("(hover:hover)").matches && !window.matchMedia("(prefers-reduced-motion:reduce)").matches
    if (moves) window.addEventListener("pointermove", light, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener("pointermove", light)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (status === "sent" || status === "error") result.current?.focus()
  }, [status])

  const start = (event: FormEvent) => {
    event.preventDefault()
    const calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches
    document.getElementById("contact")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" })
    document.getElementById(company.trim() ? "fp-name" : "fp-firma")?.focus({ preventScroll: true })
  }

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string) => String(data.get(key) ?? "").trim()
    const nda = data.get("nda") === "on"
    const found = {
      company: !company.trim() && !nda,
      name: !text("name"),
      email: !emailPattern.test(text("email")),
      consent: data.get("consent") !== "on",
    }
    setErrors(found)
    const first = (["company", "name", "email", "consent"] as const).find((key) => found[key])
    if (first) {
      document.getElementById({ company: "fp-firma", name: "fp-name", email: "fp-mail", consent: "fp-ok" }[first])?.focus()
      return
    }
    setStatus("sending")
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          email: text("email"),
          caseType: "due-diligence",
          urgency: text("deadline"),
          /* Wer zuerst eine Vertraulichkeitsvereinbarung will, dessen Firmenname bleibt im Browser */
          message: [
            `Zu prüfende Firma: ${nda ? "wird nach der Vertraulichkeitsvereinbarung genannt" : company.trim()}`,
            `Anlass: ${text("reason")}`,
            "Gesendet über die Seite /firma-pruefen",
          ].join("\n"),
          nda,
          consent: true,
        }),
      })
      setStatus(response.ok ? "sent" : "error")
    } catch {
      setStatus("error")
    }
  }

  const invalid = (key: keyof typeof errors) => ({ "aria-invalid": Boolean(errors[key]) })

  return (
    <div ref={root} className="fp">
<section className="hero" id="top"><div className="in">
  <div>
    <h1>Wer steckt hinter dieser Firma?</h1>
    <p className="lead">Wir prüfen Unternehmen und Geschäftspartner, bevor Sie unterschreiben, zahlen oder klagen. Sie erhalten einen schriftlichen Bericht, in dem jede Aussage ihre Quelle nennt.</p>
    <form className="name" onSubmit={start} noValidate>
      <label htmlFor="q">Um welche Firma geht es?</label>
      <div className="sign"><input id="q" type="text" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={60} autoComplete="off" placeholder="Name der Firma" /><button className="btn">Prüfen lassen<ArrowRight aria-hidden="true" /></button></div>
      <small>Der Name bleibt in Ihrem Browser, bis Sie eine Anfrage absenden.</small>
    </form>
    <a className="lnk" href="#bericht">Musterbericht ansehen</a>
  </div>
  <Volume company={company} />
</div></section>

<section className="chain"><div className="in">
  <div className="txt">
    <h2 className="rise">Im Vertrag steht eine Firma. Entscheiden wird ein Mensch.</h2>
    <p className="lead rise">Bei einer GmbH nennt das Handelsregister die direkten Gesellschafter. Ist der Gesellschafter selbst eine Firma, womöglich im Ausland, beginnt dort die eigentliche Arbeit. Wir folgen der Kette, bis ein Name dasteht. Reißt sie vorher ab, steht auch das im Bericht.</p>
    <p className="fict">Das Beispiel ist frei erfunden.</p>
  </div>
  <div>
    <div className="lv" style={{"--s": "clamp(24px,2.1vw,30px)"} as CSSProperties}><p>Ihr Vertragspartner</p><h3>Musterhafen Trading GmbH</h3><p>Steht im Vertrag.</p></div>
    <div className="lv" style={{"--s": "clamp(27px,2.8vw,40px)"} as CSSProperties}><p>Die Gesellschafterin</p><h3>Musterhafen Holding S.à r.l.</h3><p>Sitzt in Luxemburg und steht in der Gesellschafterliste.</p></div>
    <div className="end">Hier endet die Auskunft des deutschen Handelsregisters.</div>
    <div className="lv" style={{"--s": "clamp(28px,3.6vw,50px)"} as CSSProperties}><p>Die Treuhänderin</p><h3><span className="bar">Beispiel Nominees Ltd.</span></h3><p>Sitzt auf Zypern und hält die Anteile für jemand anderen.</p></div>
    <div className="lv" style={{"--s": "clamp(33px,4.95vw,72px)"} as CSSProperties}><p>Der mutmaßliche Eigentümer</p><h3><span className="bar">Dr. Ernst Beispiel</span></h3><p>Nach allem, was wir belegen können, entscheidet er, ob Sie Ihre Ware bekommen. In Ihrem Vertrag kommt er nicht vor.</p></div>
  </div>
</div></section>

<section className="when"><div className="in">
  <ul>
    <li className="rise"><h3>Vor der Anzahlung</h3><p>Ein neuer Lieferant verlangt Geld, bevor er liefert. Sie erfahren, ob es den Betrieb gibt und wer über Ihr Geld verfügt.</p></li>
    <li className="rise"><h3>Vor der Beteiligung</h3><p>Ein Investor steigt bei Ihnen ein, oder Sie bei ihm. Sie erfahren, wem die Gesellschaft gehört und was ihre Eigentümer früher geführt haben.</p></li>
    <li className="rise"><h3>Vor der Klage</h3><p>Ihre Kanzlei soll eine Forderung durchsetzen. Sie erfahren, welche Firmen zur Gegenseite gehören und wo sich ein Vorgehen lohnen kann.</p></li>
  </ul>
  <div className="duty rise">
    <blockquote>Das Gesetz verlangt von Geschäftsführern <span>„die Sorgfalt eines ordentlichen Geschäftsmannes“</span>.</blockquote>
    <p>So steht es in § 43 Abs. 1 GmbHG. Unser Bericht hält fest, was Sie vor Ihrer Entscheidung geprüft haben und was dabei herauskam. Sie können ihn Gesellschaftern, Beirat oder Bank vorlegen.</p>
  </div>
</div></section>

<SampleReport />

<section className="terms" id="umfang"><div className="in">
  <h2 className="rise">Erst ein Blick zum Festpreis. Mehr nur, wenn es nötig ist.</h2>
  <p className="lead rise">Viele Fragen klärt schon die erste Prüfung. Bleibt danach etwas offen, sagen wir Ihnen, was die Vertiefung bringt und kostet. Sie entscheiden neu.</p>
  <table className="rise">
    <thead><tr><td></td><th scope="col">Erster Blick</th><th scope="col">Vertiefte Prüfung</th></tr></thead>
    <tbody>
      <tr><th scope="row">Ihre Frage</th><td className="first" data-l="Erster Blick">Gibt es die Firma wirklich, und wem gehört sie auf dem Papier?</td><td className="first" data-l="Vertiefte Prüfung">Wer entscheidet dort, und was hat diese Person früher getan?</td></tr>
      <tr><th scope="row">Wir prüfen</th><td data-l="Erster Blick">Handelsregister, Gesellschafterliste, Jahresabschlüsse, Insolvenzbekanntmachungen, Sanktionslisten und Presse</td><td data-l="Vertiefte Prüfung">Zusätzlich Register im Ausland, Verbindungen zwischen Firmen und Personen und bei Bedarf den Firmensitz vor Ort</td></tr>
      <tr><th scope="row">Dauer</th><td data-l="Erster Blick">3 bis 5 Werktage</td><td data-l="Vertiefte Prüfung">2 bis 4 Wochen</td></tr>
      <tr><th scope="row">Sie erhalten</th><td data-l="Erster Blick">Kurzbericht mit Ergebnis, Auffälligkeiten und Quellen</td><td data-l="Vertiefte Prüfung">Vollständigen Bericht mit Eigentümerkette, offenen Punkten und Empfehlung</td></tr>
      <tr className="price"><th scope="row">Preis</th><td data-l="Erster Blick"><strong>Fester Betrag</strong>Steht im Angebot, bevor Sie beauftragen</td><td data-l="Vertiefte Prüfung"><strong>Festpreis je Phase</strong>Vor jeder Phase schriftlich vereinbart</td></tr>
    </tbody>
  </table>
  <div className="after rise"><span></span><div><p>Am Anfang steht ein Gespräch von etwa 20 Minuten. Es kostet nichts. Danach erhalten Sie Umfang, Frist und Preis schriftlich. Lohnt sich eine Prüfung für Sie nicht, sagen wir Ihnen das.</p><a className="btn" href="#contact">Firma prüfen lassen<ArrowRight aria-hidden="true" /></a></div></div>
</div></section>

<section className="ask" id="recht"><div className="in"><dl>
  {questions.map((item) => (
    <div className="rise" key={item.q}><dt>{item.q}</dt><dd><b>{item.short}</b>{item.long}</dd></div>
  ))}
</dl></div></section>

<section className="plate" id="wir"><div className="in">
  <div>
    <h2 className="rise">Wer für Ihren Bericht geradesteht.</h2>
    <p className="lead rise">Hier steht, wer für Ihren Bericht verantwortlich ist.</p>
    <figure><img src="/firma-pruefen/fabian-sw.webp" loading="lazy" alt="Porträt von Fabian Radlow" width={900} height={900} /></figure>
  </div>
  <dl>
    <div><dt>Verantwortlich</dt><dd className="big">Fabian Radlow<small>Leitender Ermittler</small></dd></div>
    <div><dt>Schwerpunkte</dt><dd>Recherche in offenen Quellen, Ermittlungen im Netz, Wirtschaftsspionage</dd></div>
    <div><dt>Anschrift</dt><dd>Hahnenstraße 23, 50354 Hürth</dd></div>
    <div><dt>E-Mail</dt><dd><a href="mailto:investigation@bona-fides-detektei.de">investigation@<wbr />bona-fides-detektei.de</a></dd></div>
  </dl>
</div></section>

<section className="contact" id="contact"><div className="in">
  <div>
    <h2 className="rise">Nennen Sie uns die Firma.</h2>
    <p className="lead rise">Wir melden uns binnen 24 Stunden und sagen Ihnen, was sich klären lässt.</p>
    {status === "sent" ? (
      <div className="done" ref={result} tabIndex={-1} role="status">
        <h3>Ihre Anfrage ist angekommen.</h3>
        <p>Sie erhalten binnen 24 Stunden eine Antwort per E-Mail.</p>
      </div>
    ) : (
      <form id="form" noValidate onSubmit={send}>
        <div className={errors.company ? "w bad" : "w"}>
          <label htmlFor="fp-firma">Zu prüfende Firma</label>
          <input id="fp-firma" maxLength={60} autoComplete="off" placeholder="Name der Firma" value={company} onChange={(e) => setCompany(e.target.value)} {...invalid("company")} />
          <p className="err">Bitte nennen Sie die Firma oder wählen Sie unten die Vertraulichkeitsvereinbarung.</p>
        </div>
        <div>
          <label htmlFor="fp-anlass">Anlass</label>
          <select id="fp-anlass" name="reason">{reasons.map((reason) => <option key={reason}>{reason}</option>)}</select>
        </div>
        <div>
          <label htmlFor="fp-wann">Wann müssen Sie entscheiden?</label>
          <select id="fp-wann" name="deadline">{deadlines.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        </div>
        <div className={errors.name ? "bad" : undefined}>
          <label htmlFor="fp-name">Ihr Name</label>
          <input id="fp-name" name="name" maxLength={120} autoComplete="name" {...invalid("name")} />
          <p className="err">Bitte nennen Sie uns Ihren Namen.</p>
        </div>
        <div className={errors.email ? "bad" : undefined}>
          <label htmlFor="fp-mail">Ihre E-Mail-Adresse</label>
          <input id="fp-mail" name="email" type="email" maxLength={200} autoComplete="email" {...invalid("email")} />
          <p className="err">Bitte prüfen Sie die E-Mail-Adresse.</p>
        </div>
        <div className="w">
          <label className="c"><input type="checkbox" name="nda" /><span>Bitte senden Sie mir zuerst eine Vertraulichkeitsvereinbarung. Den Namen der Firma nenne ich danach.</span></label>
        </div>
        <div className={errors.consent ? "w bad" : "w"}>
          <label className="c"><input type="checkbox" id="fp-ok" name="consent" {...invalid("consent")} /><span>Sie dürfen meine Angaben verarbeiten, um mir zu antworten. Mehr dazu in der <Link href="/datenschutz">Datenschutzerklärung</Link>.</span></label>
          <p className="err">Ohne Ihre Zustimmung dürfen wir nicht antworten.</p>
        </div>
        <div className="w">
          <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Wird gesendet…" : "Anfrage senden"}<ArrowRight aria-hidden="true" /></button>
          {status === "error" && (
            <div className="fail" ref={result} tabIndex={-1} role="alert">Die Anfrage kam nicht an. Ihre Angaben stehen noch hier. Bitte versuchen Sie es erneut oder schreiben Sie an <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</div>
          )}
        </div>
      </form>
    )}
  </div>
  <Volume company={company} />
</div></section>
    </div>
  )
}
