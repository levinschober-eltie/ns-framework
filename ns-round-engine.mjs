// NS v4 — Generische Runden-Engine (Workflow-Tool-Script)
// Aufruf: Workflow({ scriptPath: '<pfad>/ns-round-engine.mjs', args: CFG })
//
// WORKFLOW-RUNTIME-KONTRAKT (von der Workflow-Tool-Laufzeit injizierte Globals — nicht importieren):
//   args              — das CFG-Objekt (siehe unten)
//   phase(title)      — Fortschritts-Phase setzen
//   parallel(fns[])   — Array von Thunks nebenläufig ausführen → Promise<any[]> (Fehler → null im Ergebnis)
//   agent(prompt, { label, phase, schema }) → Promise<validiertes Objekt | string>
//   log(msg)          — Fortschrittszeile an den Nutzer
// Ohne diese Laufzeit ist die .mjs für sich NICHT lauffähig (node --check meldet erwartungsgemäß top-level return/await).
//
// CFG (Pflichtfelder mit *):
//   repo*             string   — absoluter Repo-Pfad (Engine validiert nur Nicht-Leere; Existenz prüft der erste Agent)
//   projectBrief*     string   — Stack, Code-Orte, Aliase, Ignorier-Pfade ("IGNORE …"), Besonderheiten
//   lenses*           array    — [{ key, title, instruction }] — Linsen dieser Runde
//   round*            number   — Rundennummer (nur fürs Labeling/Protokoll)
//   stage             string   — Eskalationsstufe (OFFENSICHTLICH|SUBTIL|TIEFGANG|PERFEKTION|FINAL), Default 'DEEP'
//   scopeNote         string   — Scope dieser Runde (Bereiche, Dateien, Ausschlüsse)
//   knownBacklog      string[] — bereits bekannte Findings/Empfehlungen (werden programmatisch + per Prompt gefiltert)
//   guardrails        string[] — Projekt-Regeln (z. B. "nie auf main pushen", "Architektur nur als Empfehlung")
//   maxFindingsPerLens number  — Cap pro Linse (Default 7)
//
// Rückgabe: { round, stage, raw, knownFiltered, dedupedCount, confirmed[], plausible[], refuted[],
//             unverified[], severityCounts, confirmedCountTotal, newConfirmedCount, lensKeys[], perLens{} }
// Konvergenz-Semantik (matcht ns.md §3): newConfirmedCount zählt NUR bestätigte Findings mit Severity ≥ B
// (S/A/B); reine C/D-Bestätigungen zählen NICHT und resetten den Konvergenz-Zähler nicht.
// confirmedCountTotal = alle bestätigten inkl. C/D (nur fürs Reporting). newConfirmedCount === 0 ⇒ Runde "clean".
// Zählung/Exit macht die Hauptsession: 1. cleane Runde → Hardening-Modus, 2. cleane in Folge → Exit.
// lensKeys = Lens-Keys DIESER Runde; die Hauptsession akkumuliert sie über Runden für min_rounds (§3/§9).

export const meta = {
  name: 'ns-round',
  description: 'NS v4 Runden-Engine: Multi-Lens adversarial Discovery → Dedup/Backlog-Abgleich → risikoskalierter Refute-Verify → triagierte Findings + Konvergenz-Zähler',
  phases: [
    { title: 'Discovery' },
    { title: 'Verify' },
  ],
}

const cfg = typeof args === 'string' ? JSON.parse(args) : (args || {})
for (const k of ['repo', 'projectBrief', 'lenses', 'round']) {
  const v = cfg[k]
  if (v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length)) {
    throw new Error(`ns-round: Pflicht-Parameter fehlt oder leer: ${k}`)
  }
}
const {
  repo, projectBrief, lenses, round,
  stage = 'DEEP',
  scopeNote = 'Gesamter Produktionscode im Repo.',
  knownBacklog = [],
  guardrails = [],
  maxFindingsPerLens = 7,
} = cfg

const FINDINGS_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['lensAssessment', 'findings'],
  properties: {
    lensAssessment: { type: 'string', description: 'Kurzes Gesamturteil der Linse über den geprüften Bereich' },
    findings: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['id', 'title', 'severity', 'file', 'line', 'rootCause', 'repro', 'impact', 'fix', 'confidence', 'isKnown'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          severity: { type: 'string', enum: ['S', 'A', 'B', 'C', 'D'] },
          file: { type: 'string' },
          line: { type: 'string' },
          rootCause: { type: 'string', description: 'Warum existiert dieser Bug? Ein Satz.' },
          repro: { type: 'string', description: 'Unter welchen konkreten Bedingungen tritt er auf (Repro-Pfad)' },
          impact: { type: 'string' },
          fix: { type: 'string' },
          confidence: { type: 'string', enum: ['HIGH', 'MEDIUM', 'LOW'] },
          isKnown: { type: 'boolean' },
        },
      },
    },
  },
}

const VERDICT_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['isReal', 'reason', 'exploitPath', 'correctedSeverity', 'fixComplexity', 'domain'],
  properties: {
    isReal: { type: 'boolean', description: 'true NUR wenn der Bug im aktuellen Code konkret belegt und erreichbar ist' },
    reason: { type: 'string', description: 'Begründung mit ZITAT der exakt gelesenen Code-Zeilen' },
    exploitPath: { type: ['string', 'null'], description: 'Konkreter, schrittweiser Auslöse-/Repro-Pfad (Request/Eingabe/Timing) — oder null wenn keiner benannt werden kann. Für S-Findings Pflicht.' },
    correctedSeverity: { type: ['string', 'null'], enum: ['S', 'A', 'B', 'C', 'D', null] },
    fixComplexity: { type: 'string', enum: ['trivial', 'small', 'medium', 'large', 'architecture'] },
    domain: { type: 'string', enum: ['auto-fix-safe', 'auto-fix-backend', 'handoff-shared-core', 'handoff-security-design', 'handoff-architecture'],
      description: 'auto-fix-* = darf NS autonom auf dem Branch fixen; handoff-* = nur Empfehlung/Freigabe' },
  },
}

// ---------- Hilfen ----------
const SEV_RANK = { S: 0, A: 1, B: 2, C: 3, D: 4 }
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-zäöüß0-9]+/g, ' ').trim()
const tokens = (s) => norm(s).split(' ').filter((t) => t.length > 3)

function matchesKnown(f, knownNorms) {
  const tks = tokens(f.title + ' ' + f.file)
  if (!tks.length) return false
  return knownNorms.some((k) => {
    const hit = tks.filter((t) => k.includes(t)).length
    return hit / tks.length >= 0.6
  })
}

const VERIFIER_ROLES = [
  { key: 'falsifizierer', brief: 'Du bist FALSIFIZIERER: Deine einzige Aufgabe ist, das Finding zu WIDERLEGEN. Suche aktiv nach Guards, Validierung, Callern, DB-Constraints oder Transaktionen, die den behaupteten Pfad abfangen. Default: isReal=false, solange du den Bug nicht selbst im Code belegen kannst.' },
  { key: 'exploiter', brief: 'Du bist ANGREIFER/EXPLOITER: Bestätige das Finding NUR, wenn du einen konkreten, schrittweisen Auslöse-Pfad (Request/Eingabe/Timing) aus dem echten Code herleiten kannst. Kein herleitbarer Pfad = isReal=false.' },
  { key: 'kontext-pruefer', brief: 'Du bist KONTEXT-PRÜFER: Prüfe Umfeld und Historie — ist es woanders gefixt, ein Duplikat, tote/unerreichbare Codestrecke, oder stimmt die Severity nicht? Lies Caller, Middleware-Kette und angrenzende Dateien.' },
]

function verifierCount(sev) {
  if (sev === 'S') return 3
  if (sev === 'A') return 2
  return 1
}

function finderPrompt(lens) {
  return `Du bist Senior-Auditor in einem adversarialen Deep-Audit (NS v4). Repo: ${repo}.
PROJEKT-BRIEF: ${projectBrief}

RUNDE ${round} — STUFE ${stage}. Deine Linse: **${lens.title}**
${lens.instruction}

SCOPE: ${scopeNote}
${guardrails.length ? `PROJEKT-GUARDRAILS (beachten, read-only — du änderst NICHTS):\n- ${guardrails.join('\n- ')}` : ''}

Lies den ECHTEN Code (Read/Grep/Glob) bevor du irgendetwas behauptest. Melde NUR reale, NEUE, konkrete Issues mit verifizierter file:line. Keine Spekulation, keine Stil-Nits, kein "man könnte eventuell". Jedes Finding braucht einen konkreten Auslöser (repro) und konkreten Schaden (impact) plus Root-Cause in einem Satz.

BEREITS BEKANNT (nicht neu melden; falls du eines berührst: isKnown=true):
${knownBacklog.length ? knownBacklog.map((k) => `- ${k}`).join('\n') : '- (nichts)'}

Severity: S=Security/Datenverlust/Crash · A=echter Bug/Falschberechnung/kaputter Flow · B=Perf/UX/A11y · C=Code-Qualität · D=fehlendes Edge-Handling.
confidence: HIGH nur wenn du den Auslöse-Pfad vollständig belegt hast.

Maximal ${maxFindingsPerLens} Findings, nach Severity geordnet, leeres Array wenn nichts Reales. Qualität vor Menge — False Positives verbrennen das Verify-Budget.`
}

function verifyPrompt(f, role, idx) {
  return `Unabhängige adversariale GEGENPRÜFUNG (Verifier #${idx + 1}) eines NS-Findings im Repo ${repo}.
${role.brief}

Du kennst NUR den Claim — die Herleitung des Finders bekommst du bewusst nicht. Reproduziere oder widerlege eigenständig aus dem Code.

CLAIM:
- Titel: ${f.title}
- Behauptete Severity: ${f.severity}
- Ort: ${f.file}:${f.line}
- Auslöse-Bedingung: ${f.repro}
- Behaupteter Impact: ${f.impact}

Lies den tatsächlichen Code an ${f.file} UND Caller/Middleware/Kontext. Prüfe: (1) Tut der Code wirklich das Behauptete? (2) Fängt es Validierung/Guard/Constraint/Transaktion woanders ab? (3) Ist der Pfad in Produktion erreichbar? (4) Bereits gefixt (git log/blame bei Bedarf)? (5) Stimmt die Severity?

Gib VERDICT_SCHEMA: isReal (nur bei konkretem Beleg), reason (mit ZITAT der gelesenen Zeilen), exploitPath (konkreter schrittweiser Auslöse-/Repro-Pfad — bei S-Findings Pflicht, sonst null), correctedSeverity (oder null wenn korrekt), fixComplexity, domain (auto-fix-safe/auto-fix-backend = NS darf autonom auf dem Branch fixen · handoff-* = nur Empfehlung, z. B. Multi-Tenancy-/Architektur-/Security-Design-Änderungen).`
}

// ---------- Phase 1: Discovery (parallel, read-only) ----------
phase('Discovery')
const discovered = await parallel(lenses.map((lens) => () =>
  agent(finderPrompt(lens), { label: `R${round}-find:${lens.key}`, phase: 'Discovery', schema: FINDINGS_SCHEMA })
    .then((r) => ({ lens, result: r }))
))

const knownNorms = knownBacklog.map(norm)
const rawAll = []
for (const d of discovered.filter(Boolean)) {
  for (const f of (d.result && d.result.findings) || []) rawAll.push({ ...f, lens: d.lens.key })
}

// Backlog-Abgleich: Prompt-Selbstauskunft ODER programmatischer Token-Match
const fresh = rawAll.filter((f) => !f.isKnown && !matchesKnown(f, knownNorms))
const knownFiltered = rawAll.length - fresh.length

// Cross-Lens-Dedup nach file::title VOR dem Verify-Fanout
const seen = new Set()
const deduped = fresh.filter((f) => {
  const k = `${norm(f.file)}::${norm(f.title)}`
  if (seen.has(k)) return false
  seen.add(k)
  return true
})
log(`R${round} Discovery: ${rawAll.length} roh → ${knownFiltered} bekannt gefiltert → ${deduped.length} nach Dedup ins Verify`)

// ---------- Phase 2: Verify (risikoskaliert, perspektiv-divers, refute-default) ----------
phase('Verify')
const verified = await parallel(deduped.map((f) => () => {
  const n = verifierCount(f.severity)
  const roles = VERIFIER_ROLES.slice(0, n)
  return parallel(roles.map((role, i) => () =>
    agent(verifyPrompt(f, role, i), { label: `R${round}-verify:${f.id}#${role.key}`, phase: 'Verify', schema: VERDICT_SCHEMA })
  )).then((votes) => {
    const good = votes.filter(Boolean)
    if (!good.length) return { ...f, status: 'unverified', verdicts: [] }
    const realVotes = good.filter((v) => v.isReal).length
    // STRIKTE Mehrheit: Patt (1:1) bestätigt NICHT → 'plausible'
    let status = realVotes > good.length / 2 ? 'confirmed' : (realVotes > 0 ? 'plausible' : 'refuted')
    const corrections = good.map((v) => v.correctedSeverity).filter(Boolean)
    const severity = corrections.length
      ? corrections.reduce((a, b) => (SEV_RANK[a] <= SEV_RANK[b] ? a : b))
      : f.severity
    // S-Exploit-Pflicht (ns.md §5.2): ein bestätigtes S braucht mind. einen benannten Exploit-/Repro-Pfad,
    // sonst Downgrade auf 'plausible'. Greift auf die effektive (verifizierer-korrigierte) Severity.
    if (status === 'confirmed' && severity === 'S') {
      const hasExploit = good.some((v) => v.isReal && v.exploitPath && String(v.exploitPath).trim().length > 8)
      if (!hasExploit) status = 'plausible'
    }
    const domains = good.map((v) => v.domain).filter(Boolean)
    // konservativste Domain gewinnt: irgendein handoff-* ⇒ Handoff
    const domain = domains.find((d) => d.startsWith('handoff-')) || domains[0] || 'handoff-shared-core'
    const cplx = good.map((v) => v.fixComplexity).filter(Boolean)
    const CPLX_RANK = { trivial: 0, small: 1, medium: 2, large: 3, architecture: 4 }
    const fixComplexity = cplx.length ? cplx.reduce((a, b) => (CPLX_RANK[a] >= CPLX_RANK[b] ? a : b)) : 'medium'
    return { ...f, status, severity, domain, fixComplexity, verdicts: good.map((v) => v.reason) }
  })
}))

const all = verified.filter(Boolean)
const byStatus = (s) => all.filter((f) => f.status === s)
const confirmed = byStatus('confirmed').sort((a, b) => SEV_RANK[a.severity] - SEV_RANK[b.severity])
const sevCounts = { S: 0, A: 0, B: 0, C: 0, D: 0 }
for (const f of confirmed) sevCounts[f.severity]++

const perLens = {}
for (const lens of lenses) {
  const mine = all.filter((f) => f.lens === lens.key)
  perLens[lens.key] = {
    raw: rawAll.filter((f) => f.lens === lens.key).length,
    confirmed: mine.filter((f) => f.status === 'confirmed').length,
    refuted: mine.filter((f) => f.status === 'refuted').length,
  }
}

log(`R${round} ${stage}: ${confirmed.length} bestätigt (S:${sevCounts.S} A:${sevCounts.A} B:${sevCounts.B} C:${sevCounts.C} D:${sevCounts.D}) · ${byStatus('plausible').length} plausibel · ${byStatus('refuted').length} widerlegt · ${byStatus('unverified').length} unverifiziert`)

const slim = (f) => ({ id: f.id, title: f.title, severity: f.severity, file: f.file, line: f.line, rootCause: f.rootCause, repro: f.repro, impact: f.impact, fix: f.fix, lens: f.lens, domain: f.domain, fixComplexity: f.fixComplexity, confidence: f.confidence })

// Konvergenz-Zähler: nur S/A/B zählen (ns.md §3) — C/D-Bestätigungen resetten den Zähler NICHT.
const confirmedAtLeastB = confirmed.filter((f) => SEV_RANK[f.severity] <= SEV_RANK.B)

return {
  round, stage,
  raw: rawAll.length,
  knownFiltered,
  dedupedCount: deduped.length,
  confirmed: confirmed.map(slim),
  plausible: byStatus('plausible').map((f) => ({ ...slim(f), verdicts: f.verdicts })),
  refuted: byStatus('refuted').map((f) => ({ id: f.id, title: f.title, file: f.file, reason: (f.verdicts || [])[0] || '' })),
  unverified: byStatus('unverified').map(slim),
  severityCounts: sevCounts,
  confirmedCountTotal: confirmed.length,       // alle bestätigten inkl. C/D — fürs Reporting
  newConfirmedCount: confirmedAtLeastB.length, // NUR ≥ B — treibt den Konvergenz-Zähler (§3)
  lensKeys: lenses.map((l) => l.key),          // Lens-Keys dieser Runde — Hauptsession akkumuliert für min_rounds
  perLens,
}
