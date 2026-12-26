"use client"

import { useEffect, useRef, type CSSProperties } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

const spreads = [["0"], ["e", "1"], ["2", "3"], ["4", "5"]]
const spreadNames = ["Einband", "Ergebnis", "Eigentümer und Auffälligkeiten", "Offene Punkte und Quellen"]
const pageNames = ["Einband", "Hinweis", "Ergebnis", "Eigentümer", "Auffälligkeiten", "Offene Punkte", "Quellen"]

/**
 * Der Musterbericht zum Blättern. Am Rechner ein Buch mit drei Blättern, auf dem
 * Telefon eine Reihe einzelner Seiten. Das Markup ändert React nach dem ersten
 * Rendern nie, deshalb dürfen die Klassen hier direkt gesetzt werden.
 */
export function SampleReport() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = root.current
    if (!section) return
    const one = <T extends HTMLElement>(selector: string) => section.querySelector<T>(selector) as T
    const all = <T extends HTMLElement>(selector: string) => Array.from(section.querySelectorAll<T>(selector))
    const book = one("#book")
    const prev = one<HTMLButtonElement>("#prev")
    const next = one<HTMLButtonElement>("#next")
    const position = one("#pos")
    const leaves = all(".leaf")
    const faces = all(".face")
    const strip = ["0", "e", "1", "2", "3", "4", "5"].map((page) => one(`[data-p="${page}"]`))
    const wide = window.matchMedia("(min-width:1001px)")
    const calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches
    const off = new AbortController()
    const timers: number[] = []
    let spread = 0
    let page = 0
    let touched = false

    const readStrip = () => {
      const centre = book.scrollLeft + book.clientWidth / 2
      let best = Infinity
      strip.forEach((face, index) => {
        const distance = Math.abs(face.offsetLeft - book.offsetLeft + face.offsetWidth / 2 - centre)
        if (distance < best) {
          best = distance
          page = index
        }
      })
      if (position.textContent !== pageNames[page]) position.textContent = pageNames[page]
      prev.disabled = page === 0
      next.disabled = page === strip.length - 1
    }

    const paint = () => {
      if (!wide.matches) {
        faces.forEach((face) => (face.inert = false))
        readStrip()
        return
      }
      book.classList.toggle("closed", spread === 0)
      leaves.forEach((leaf, index) => {
        const flipped = index < spread
        const settle = () => {
          leaf.style.zIndex = String(leaf.classList.contains("f") ? index + 1 : 9 - index)
        }
        if (leaf.classList.contains("f") !== flipped) {
          leaf.classList.toggle("f", flipped)
          leaf.style.zIndex = "20"
          timers.push(window.setTimeout(settle, calm ? 0 : 1400))
        } else settle()
      })
      faces.forEach((face) => (face.inert = !spreads[spread].includes(face.dataset.p ?? "")))
      position.textContent = spreadNames[spread]
      prev.disabled = spread === 0
      next.disabled = spread === 3
    }

    const turn = (to: number) => {
      touched = true
      spread = Math.max(0, Math.min(3, to))
      paint()
    }
    const slide = (to: number) => {
      const face = strip[Math.max(0, Math.min(strip.length - 1, to))]
      book.scrollTo({
        left: face.offsetLeft - book.offsetLeft - (book.clientWidth - face.offsetWidth) / 2,
        behavior: calm ? "auto" : "smooth",
      })
    }

    const on = { signal: off.signal }
    prev.addEventListener("click", () => (wide.matches ? turn(spread - 1) : slide(page - 1)), on)
    next.addEventListener("click", () => (wide.matches ? turn(spread + 1) : slide(page + 1)), on)
    book.addEventListener("scroll", () => !wide.matches && readStrip(), { passive: true, signal: off.signal })
    book.addEventListener(
      "click",
      (event) => {
        const target = event.target as HTMLElement
        if (wide.matches && spread === 0 && target.closest(".cover")) return turn(1)
        const note = target.closest<HTMLElement>(".fn")
        if (!note) return
        all(".hit").forEach((hit) => hit.classList.remove("hit"))
        one(`#s${note.dataset.s}`).classList.add("hit")
        if (wide.matches) turn(3)
        else slide(6)
        position.textContent = `Quelle ${note.dataset.s}`
      },
      on,
    )
    section.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "ArrowRight") next.click()
        if (event.key === "ArrowLeft") prev.click()
      },
      on,
    )
    wide.addEventListener("change", paint, on)
    paint()

    /* Beim ersten Blick schlägt sich das Buch einmal selbst auf */
    const opener = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        opener.disconnect()
        if (wide.matches) timers.push(window.setTimeout(() => !touched && spread === 0 && turn(1), 700))
      },
      { threshold: 0.4 },
    )
    opener.observe(book)

    return () => {
      off.abort()
      opener.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  return (
<section ref={root} className="report" id="bericht">
  <div className="in top">
    <h2 className="rise">Das halten Sie am Ende in der Hand.</h2>
    <p className="rise">Blättern Sie durch den Musterbericht. Die kleinen Ziffern führen Sie zur jeweiligen Quelle. Firma, Personen und Befunde sind erfunden.</p>
  </div>
  <div className="in desk">
    <div className="book closed" id="book" role="group" aria-label="Musterbericht">
      <div className="leaf" data-i="0">
        <div className="face cover" data-p="0"><div className="foil"><b>BONA FIDES</b><p className="q">Wer steckt hinter <i>Musterhafen Trading GmbH?</i></p><small><span>Vertraulicher Bericht</span><span>Muster</span></small></div></div>
        <div className="face end-paper" data-p="e"><strong>Dieses Exemplar ist ein Muster.</strong><p>Die geschwärzten Stellen sehen im echten Bericht nur Sie und die Personen, die Sie bestimmen.</p></div>
      </div>
      <div className="leaf" data-i="1">
        <div className="face page" data-p="1">
          <h3>Ergebnis</h3>
          <dl className="qa"><dt>Ihre Frage</dt><dd>Sollen wir der Musterhafen Trading GmbH <i className="k" style={{"--k": "4.5em"} as CSSProperties}></i> Euro anzahlen?</dd><dt>Unsere Antwort</dt><dd>Nur gegen Sicherheit.</dd></dl>
          <ol className="fnd">
            <li><span>1</span><p>Die Firma ist eingetragen und am Sitz tätig. <button type="button" className="fn" data-s="1" aria-label="Quelle 1">1</button> <button type="button" className="fn" data-s="2" aria-label="Quelle 2">2</button></p></li>
            <li><span>2</span><p>Die Geschäftsführerin hält keine Anteile. Hinter der Holding steht eine Treuhänderin. <button type="button" className="fn" data-s="3" aria-label="Quelle 3">3</button> <button type="button" className="fn" data-s="4" aria-label="Quelle 4">4</button> <button type="button" className="fn" data-s="5" aria-label="Quelle 5">5</button></p></li>
            <li><span>3</span><p>Der mutmaßliche Eigentümer führte zwei Firmen, die insolvent wurden, während Anzahlungen offen waren. <button type="button" className="fn" data-s="6" aria-label="Quelle 6">6</button></p></li>
          </ol>
          <p className="rec"><b>Empfehlung.</b> Zahlen Sie erst, wenn eine Bank für die Anzahlung bürgt. Die Vertragsklausel dazu formuliert Ihre Kanzlei.</p>
          <p className="foot"><span>Muster, frei erfunden</span><span>1</span></p>
        </div>
        <div className="face page l" data-p="2">
          <h3>Wem die Firma gehört</h3>
          <ul className="own">
            <li className="sure"><b>Musterhafen Trading GmbH</b><span>Geschäftsführerin: <i className="k" style={{"--k": "6em"} as CSSProperties}></i> <button type="button" className="fn" data-s="1" aria-label="Quelle 1">1</button></span></li>
            <li className="sure"><b>Musterhafen Holding S.à r.l.</b><span>Luxemburg, hält 100 Prozent <button type="button" className="fn" data-s="3" aria-label="Quelle 3">3</button></span></li>
            <li className="sure"><b>Beispiel Nominees Ltd.</b><span>Zypern, hält 100 Prozent, als Treuhänderin tätig <button type="button" className="fn" data-s="4" aria-label="Quelle 4">4</button> <button type="button" className="fn" data-s="5" aria-label="Quelle 5">5</button></span></li>
            <li><b>Dr. Ernst Beispiel</b><span>Mutmaßlicher Berechtigter. Seine Anschrift, seine Telefonnummer und seine frühere Prokuristin tauchen in allen drei Gesellschaften auf.</span></li>
          </ul>
          <p className="keyl" style={{marginTop: "1.6em"} as CSSProperties}><span><i className="s"></i>durch Dokumente belegt</span><span><i></i>aus Hinweisen geschlossen</span></p>
          <p className="foot"><span>2</span><span>Muster, frei erfunden</span></p>
        </div>
      </div>
      <div className="leaf" data-i="2">
        <div className="face page" data-p="3">
          <h3>Was uns aufgefallen ist</h3>
          <ul className="chk">
            <li><h4>Existenz und Betrieb</h4><span className="lvl"><span>unauffällig</span>{"\u00a0"}<i className="x"></i><i></i><i></i></span><p>Die Firma ist eingetragen und am Sitz tätig. <button type="button" className="fn" data-s="1" aria-label="Quelle 1">1</button> <button type="button" className="fn" data-s="2" aria-label="Quelle 2">2</button></p></li>
            <li><h4>Eigentum</h4><span className="lvl"><span>klären</span>{"\u00a0"}<i className="x"></i><i className="x"></i><i></i></span><p>Die Anteile liegen bei einer Treuhänderin im Ausland. <button type="button" className="fn" data-s="4" aria-label="Quelle 4">4</button> <button type="button" className="fn" data-s="5" aria-label="Quelle 5">5</button></p></li>
            <li><h4>Vorgeschichte</h4><span className="lvl"><span>kritisch</span>{"\u00a0"}<i className="x"></i><i className="x"></i><i className="x"></i></span><p>Zwei frühere Firmen des Berechtigten wurden insolvent. In beiden Fällen waren Anzahlungen offen. <button type="button" className="fn" data-s="6" aria-label="Quelle 6">6</button></p></li>
            <li><h4>Jahresabschlüsse</h4><span className="lvl"><span>klären</span>{"\u00a0"}<i className="x"></i><i className="x"></i><i></i></span><p>Das Eigenkapital sinkt seit drei Jahren. <button type="button" className="fn" data-s="7" aria-label="Quelle 7">7</button></p></li>
            <li><h4>Sanktionslisten</h4><span className="lvl"><span>unauffällig</span>{"\u00a0"}<i className="x"></i><i></i><i></i></span><p>Kein Treffer zu Firma, Organen und Eigentümern. <button type="button" className="fn" data-s="8" aria-label="Quelle 8">8</button></p></li>
          </ul>
          <p className="foot"><span>Muster, frei erfunden</span><span>3</span></p>
        </div>
        <div className="face page l" data-p="4">
          <h3>Was offen bleibt</h3>
          <p className="intro">Zwei Punkte ließen sich nicht belegen. Wir nennen sie, damit Sie wissen, wo Ihr Restrisiko liegt.</p>
          <ul className="open">
            <li><h4>Der Treuhandvertrag</h4><p>Er ist nicht öffentlich. Dass Dr. Beispiel der Berechtigte ist, ergibt sich aus drei übereinstimmenden Hinweisen, die Anlage B einzeln aufführt.</p></li>
            <li><h4>Der Verbleib früherer Anzahlungen</h4><p>Die Verfahren <i className="k" style={{"--k": "4em"} as CSSProperties}></i> und <i className="k" style={{"--k": "4em"} as CSSProperties}></i> sind abgeschlossen. Einsicht in die Akten kann Ihre Kanzlei beantragen, wenn sie ein rechtliches Interesse darlegt.</p></li>
            <li><h4>Unser Vorschlag</h4><p>Bitten Sie den Vertragspartner, seinen wirtschaftlich Berechtigten schriftlich zu benennen. Die Antwort wird Ihnen viel verraten.</p></li>
          </ul>
          <p className="foot"><span>4</span><span>Muster, frei erfunden</span></p>
        </div>
      </div>
      <div className="base face page" data-p="5">
        <h3>Quellen</h3>
        <ol className="src">
          <li id="s1"><span>1</span><span>Handelsregister B, Amtsgericht <i className="k" style={{"--k": "5em"} as CSSProperties}></i>, aktueller und chronologischer Abdruck</span></li>
          <li id="s2"><span>2</span><span>Fotos des Firmensitzes, aufgenommen am <i className="k" style={{"--k": "4em"} as CSSProperties}></i></span></li>
          <li id="s3"><span>3</span><span>Gesellschafterliste, eingereicht am <i className="k" style={{"--k": "4em"} as CSSProperties}></i></span></li>
          <li id="s4"><span>4</span><span>Handelsregister Luxemburg, Auszug und Satzung</span></li>
          <li id="s5"><span>5</span><span>Handelsregister Zypern, Jahresmeldung der Treuhänderin</span></li>
          <li id="s6"><span>6</span><span>Insolvenzbekanntmachungen, Az. <i className="k" style={{"--k": "4em"} as CSSProperties}></i> und <i className="k" style={{"--k": "4em"} as CSSProperties}></i></span></li>
          <li id="s7"><span>7</span><span>Veröffentlichte Jahresabschlüsse der letzten drei Geschäftsjahre</span></li>
          <li id="s8"><span>8</span><span>Sanktionslisten der EU und der Vereinten Nationen</span></li>
        </ol>
        <p className="intro">Zu jeder Quelle liegt eine Kopie mit Abrufdatum in der Anlage.</p>
        <p className="foot"><span>Muster, frei erfunden</span><span>5</span></p>
      </div>
    </div>
    <div className="pager"><button id="prev" type="button" aria-label="Zurückblättern"><ArrowLeft aria-hidden="true" /></button><output id="pos" aria-live="polite">Einband</output><button id="next" type="button" aria-label="Weiterblättern"><ArrowRight aria-hidden="true" /></button></div>
  </div>
</section>
  )
}
