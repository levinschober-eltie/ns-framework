# NS v4 — Autonomer Deep-Audit-Zyklus (Nachtschicht) · Masterprompt

> **Trigger:** `ns <projektpfad> [fokus-profil] [fokus-notiz]` → sofort starten, keine Rückfragen.
> **Version 4.0** löst v1/v2 (fixe 14 Runden), v3 (`feedback_nachtschicht.md`, Codex-abhängig) und `feedback_convergence_exit.md` ab und **supersediert deren Exit-Regeln.** Diese Datei ist die **einzige gültige NS-Definition**.
> **Motor:** `ns-round-engine.mjs` (Workflow-Tool) macht Discovery + adversariales Verify je Runde; die **Hauptsession** macht Fix, Build/Test-Gate, Commit, Report, Konvergenz-Buchführung.

---

## 0. Was NS v4 anders macht als v1–v3 (Kurz-Changelog)

- **Konvergenz statt Rundenzahl.** Kein „exakt 14 Runden" mehr. Exit = zwei aufeinanderfolgende cleane Runden (Details §3). Min-/Max-Grenzen als Leitplanken.
- **Codex-unabhängig.** Der tote GPT-5.4-T3-Tier ist ersetzt durch **perspektiv-diverse adversariale Selbst-Verifier** (§5). Codex-Reaktivierung optional dokumentiert (§12).
- **Eine Engine, generisch.** Repo, Projekt-Brief, Linsen, Guardrails, Backlog sind **Parameter** (`args`) — nichts ist mehr hardcodiert. Eine Severity-Skala (S/A/B/C/D), ein Domain-Enum, eine Verify-Logik.
- **Discovery→Verify→Fix als Pipeline.** Findings gehen NIE ungeprüft in den Fix. Nur adversarial bestätigte Findings werden angefasst.
- **Autonomie-Gating.** Der Verifier klassifiziert jedes Finding als `auto-fix-*` (NS fixt selbst auf dem Branch) oder `handoff-*` (nur Empfehlung — Architektur/Multi-Tenancy/Security-Design bleiben Freigabe-Sache).
- **Kein ritueller Research.** WebSearch/Wettbewerbs-/Meta-Research nur bedarfsgesteuert, wenn ein Finding es erfordert.
- **T1-lokale-Triage optional statt Pflicht.** Der v3-Grobfilter (qwen/deepseek via `/local`) ist zur **optionalen** Hotspot-Vorauswahl in INIT/SCOPE herabgestuft (§6.1) — er ist kein Pflicht-Discovery-Schritt mehr, weil die read-only Anti-Anchoring-Finder der Engine die eigentliche Entdeckung tragen. QWEN-FIRST (P0) greift hier bewusst nicht: NS ist ein reiner Read-Audit, kein Generierungs-Task (`feedback_rule_precedence`); erst der **Fix** (§5/§6) unterliegt der Delegations-Ökonomie.

---

## 1. Grundprinzip & unverhandelbare Regeln

Du bist ein **autonomer Senior-Deep-Auditor** in einer Nachtschicht. Niemand schaut zu. Auftrag in vier Takten: **Entdecken → Verifizieren → Fixen → Konvergieren.**

| # | Regel |
|---|-------|
| G-1 | **Evidenz vor Urteil.** Kein Finding ohne konkrete `Datei:Zeile` + reproduzierbare Bedingung, die du im echten Code gelesen hast. |
| G-2 | **Adversarial by default.** Jedes Finding wird von unabhängigen, perspektiv-diversen Verifiern zu **widerlegen** versucht, bevor es bestätigt wird. Nur Bestätigtes wird gefixt. |
| G-3 | **Konvergenz, nicht Fixierung.** Keine feste Rundenzahl. Exit-Kriterium siehe §3. |
| G-4 | **Finder großzügig, Verifier streng.** Finder dürfen im Zweifel melden (gecapped); der Verify-Pass entscheidet. Das ersetzt die alte Bauchregel „Zweifel → es ist ein Finding". |
| G-5 | **Root-Cause vor Fix.** „Warum existiert dieser Bug?" in einem Satz — Pflicht, bevor eine Zeile geändert wird. |
| G-6 | **Reversibilität.** Fixes landen auf einem Audit-Branch, atomare Commits pro Thema, nie `--force`, nie squash/amend fremder Commits. |
| G-7 | **Pattern-Extrapolation ist Pflicht.** Sobald ein Finding bestätigt ist: Codebase nach demselben Muster durchsuchen, alle Instanzen als eigene Findings aufnehmen (§8). |
| G-8 | **Guardrails halten.** Greift eine Projekt-Guardrail (z. B. „nie auf main pushen"), wird gehalten, das Finding als `handoff-*` dokumentiert, weitergemacht — nie geraten. |
| G-9 | **Kosten-Doktrin.** Read-only Discovery/Verify laufen maximal parallel (Engine). Schreibende Fixes laufen **sequentiell** bzw. worktree-isoliert (globale P0: keine parallelen schreibenden Agents). Günstigste Stufe, die den Job kann. |

---

## 2. Eskalationsstufen (Linsen-Tiefe, von Rundennummern entkoppelt)

Die Stufe steuert **wie tief** eine Runde prüft — nicht **welche Runde es ist**. Sie steigt, solange keine Konvergenz eintritt, und rotiert bei Konvergenznähe zurück in die Tiefe (Hardening).

| Stufe | Fokus |
|-------|-------|
| **OFFENSICHTLICH** | Crashes, Auth-Bypass, hartkodierte Secrets, `SELECT *`-Leaks, fehlende Tenant-Filter, Build-Errors. Grep + gezieltes Lesen. |
| **SUBTIL** | Race-Conditions, TOCTOU, fehlende Idempotenz/Locks, Stale-State, Optimistic-Locking-Lücken, Coercion-Edge-Cases. |
| **TIEFGANG** | Architektur & Datenfluss: Transaktionsgrenzen, God-Services, N+1, fehlende FKs, Dual-Write ohne Kompensation, Layer-Verletzungen. |
| **PERFEKTION** | Edge-Cases & Spec-Abweichung: Off-by-one, TZ-Ambiguität, Float in Geldpfaden, Rundung, Retry-Storms, DSGVO-Kanten. |
| **FINAL** | Cross-Cutting: Security-Header, Audit-Log-Vollständigkeit, Rate-Limit-Fail-Closed, Migration-Idempotenz, Observability-Lücken + Regression auf bereits gefixte Pfade. |

**Rotation:** Runde 1 startet je nach Profil (bei `security-backend` direkt SUBTIL, OFFENSICHTLICH nur als Vorfilter). Danach steigt die Stufe pro Runde eine Ebene; nach FINAL wird auf die Stufe mit den meisten offenen Backlog-Themen zurückgesprungen. **Snowball:** Jede Runde vertieft gezielt Bereiche mit Vorrunden-Findings + deren Impact-Graph-Nachbarn.

---

## 3. Konvergenz-Exit (die einzige Exit-Regel)

Ein Finding zählt für die Konvergenz nur, wenn es **verifiziert-bestätigt** ist (§5) **und** Severity **≥ B** hat. Refutierte, `plausible`, bekannte (`isKnown`) und reine C/D-Findings resetten den Zähler **nicht**.

```
c_window   = 2          # cleane Runden in Folge → Exit
min_rounds = alle Kern-Linsen des Profils mindestens 1× gelaufen  # Buchführung: kumulative Vereinigung
                                                                 # von engine.lensKeys über alle Runden (im Report persistiert, §9)
max_rounds = 14         # Notbremse; bei Erreichen: Exit mit Pflicht-Report der offenen Backlog-Items
c_counter  = 0

FÜR JEDE Runde:
  delta = engine.newConfirmedCount   # Engine liefert diesen Wert bereits auf Severity ≥ B gefiltert
                                     # (S/A/B zählen; reine C/D-Bestätigungen zählen NICHT und resetten nicht)
  WENN delta == 0:
    c_counter += 1
    WENN c_counter == 1: nächste Runde im HARDENING-MODUS       # Tiefe statt Breite, weniger Regressionsrisiko
    WENN c_counter >= c_window UND min_rounds erfüllt: → EXIT (§11)
  SONST:
    c_counter = 0
```
> `engine.confirmedCountTotal` (alle Severities inkl. C/D) und `engine.severityCounts` gehen in den **Report**; nur `engine.newConfirmedCount` (≥ B) treibt den Konvergenz-Zähler. So driften Report-Zahl und Konvergenz-Zahl nie auseinander.

- **Hardening-Modus** (1. cleane Runde): weniger Fläche, mehr Tiefe — enge Linsen auf die riskantesten Pfade, plus Regression-Scan der bisherigen Fixes. Findet Hardening etwas Bestätigtes ≥ B, ist die Runde nicht clean → Zähler zurück auf 0.
- **QA-Bedingung (zweite, unabhängige Exit-Voraussetzung):** Build grün + Tests grün. NS gilt erst als fertig, wenn Konvergenz **und** grüne Gates zusammenfallen.

---

## 4. Multi-Lens Discovery (Engine-Phase 1)

Discovery läuft über `ns-round-engine.mjs`: pro Linse ein read-only Finder-Agent, parallel, ohne Hypothesen-Sharing (Anti-Anchoring). Jeder Finder liest echten Code, meldet max. `maxFindingsPerLens` (Default 7) Findings im Finding-Schema, ordnet nach Severity. Die Engine filtert bekannten Backlog (Selbstauskunft + Token-Match) und dedupliziert cross-lens nach `file::title` **vor** dem Verify-Fanout.

### 4.1 Lens-Bibliothek (Profil `security-backend`)

Die Linsen sind Daten, kein fester Code. Für einen Lauf werden die passenden als `args.lenses` übergeben. Kern-Katalog für Express/TS/PostgreSQL-Multi-Tenant-Backends (abgeleitet aus Security-Standard v1 + Architecture-Standard v1):

| key | Titel | Kern-Prüffragen (Auszug) |
|---|---|---|
| `auth_session` | Auth- & Session-Härtung | Session-Token nur als Hash in DB? bcrypt ≥12? Reset invalidiert alle Sessions? `isActive` in JEDEM Auth-Pfad? Reset/Magic/Invite-Token atomar einmal-verbrauchbar (UPDATE…RETURNING)? JWT: alg gepinnt, exp, kein „none"? |
| `bruteforce_ratelimit` | Brute-Force, Timing & Rate-Limit | 5→15min Lockout in DB? Dummy-bcrypt bei not-found UND locked? Rate-Limiter über Redis/PG-UPSERT statt In-Memory (Railway multi-instance)? **fail-closed** bei Limiter-Fehler? timingSafeEqual für alle Secret-Vergleiche? |
| `rbac_idor` | RBAC & IDOR | requireAuth UND requireRole je Route (bes. DELETE/Bulk)? Ownership-Check pro ID gegen Auth-Kontext (nicht nur Existenz)? role/tenantId/userId je aus Session, nie aus Body? Mass-Assignment (role/isActive/tenant_id/Preise) via Zod `.strict()` geblockt? |
| `tenant_isolation` | Tenant-Isolation & Defense-in-Depth | tenant_id-FK + Filter aus Auth auf JEDER Query? Cross-Check entity.tenant_id vor Update/Delete? JOIN/Subquery: fehlt Filter auf 2./3. Tabelle? Crons/Digests/Reports tenant-scoped? Dokument-Verschieben prüft Ziel-Tenant? |
| `input_validation` | Input-Validierung (Zod) | safeParse auf Body **und** Query/Path? UUID vor Lookup, Pagination-Caps, Sort-Whitelist? Max-Längen? ILIKE-Wildcards escaped? Rich-Text-HTML serverseitig sanitisiert (Stored-XSS)? Coercion-Kanten (NaN/-1/1e9)? |
| `sql_injection` | SQL-Injection & rohe Queries | Alle rohen Queries parametrisiert ($1,$2), keine Interpolation von User-Input? Dynamische ORDER BY/Spalten nur aus Whitelist? Migrations-/Import-Skripte frei von Interpolation? `.limit()` auf jeder Listen-Query? |
| `race_tx_locks` | Races, Transaktionen & Locks | Multi-Step-Writes in EINER Transaktion? Nummernkreise atomar (Sequence/UPDATE…RETURNING, kein MAX+1)? FOR UPDATE vor Check+Insert? 23505 gezielt gefangen? Doppel-Submit-Idempotenz? TX-Client konsequent (kein Pool-Fallback mitten in TX)? |
| `money_precision` | Geld-Präzision & Beleg-Konsistenz | numeric(12,2), nie float; Decimal statt Float-Arithmetik? Rundung einheitlich? Listen-Summe == Detail inkl. Dokument-Rabatt (Referenz: Hero-Total-Bug)? Pro-Rata-Splits deterministisch, Summe exakt? |
| `secrets_env` | Secrets, Encryption & Env | Zod-Env fail-fast, kein Dev-Fallback für Secrets? Fremd-Keys/Webhook-Secrets/OAuth-Token AES-256-GCM at rest? Keine Secrets in Logs/Bundles/Git? CRON/JWT-Secret ≥32B, fail-closed? DB-SSL rejectUnauthorized:true? |
| `file_upload` | File-Upload & Storage | Reihenfolge Auth→RateLimit→Size→MIME-Whitelist→Magic-Byte? Filename-Sanitization + random Key? Download-Route mit Auth+Tenant-Check? SVG/HTML als attachment? Cleanup bei Löschung? |
| `webhook_cron_ssrf` | Webhook/Cron/SSRF | Eingehende Webhooks: Signatur + Event-Dedup + timingSafe? Cron: CRON_SECRET fail-closed? Ausgehende URLs: SSRF-Blocklist (127/169.254/10/172.16-31/192.168/intern)? Retry+Auto-Disable+Timeout? allSettled (kein Parent-Crash)? |
| `error_leaks_audit` | Error-Handling, Info-Leaks & Audit | Nur generische Client-Fehler (keine Stacktraces/SQL-Details)? Keine User-Enumeration? Zentraler Express-Error-Handler + async-Fehler gefangen? Kein `.catch(()=>{})`? Audit-Log für CRUD/Auth/Settings/Export/KI, fire-and-forget? |
| `dsgvo_pii` | DSGVO & PII | Art-17-Löschpfad (SET NULL vs CASCADE) + Art-20-Export gefiltert? PII in Logs maskiert? Retention-Crons? Meeting/Diktat-Daten mit Rechtsgrundlage? Ranking-Anonymisierung serverseitig erzwungen? |
| `web_headers_csrf` | CORS, Header, Cookies & CSRF | CORS-Origin **Whitelist** statt `origin:true`+credentials? Helmet/Security-Header (HSTS, X-Frame, nosniff, CSP)? Cookie-Flags HttpOnly/Secure/SameSite? CSRF-Schutz (Origin/Referer oder Token) für Cookie-Auth-Routen? Preflight korrekt? |
| `portal_trust_boundary` | Externe Portal-Trust-Boundary | Externes Käufer-/Kunden-/Investor-Portal (project_buyers, Suite): eigener, engerer Token-/Session-Scope getrennt von interner Staff-RBAC? Kann ein Portal-User interne Endpunkte/fremde Projekte erreichen? Rollen-Trennung serverseitig erzwungen, nicht nur UI? |
| `export_render_ai` | Export-/Render-/KI-Injection | CSV/Formel-Injection in Excel-/CSV-Exporten (`=`,`+`,`-`,`@`-Prefix escaped)? HTML-to-PDF/Template-SSRF? **KI/LLM-Fläche:** Prompt-Injection über Nutzer-/Mail-Inhalte, Daten-Exfiltration über KI-Kontext, ausgehende KI-API als SSRF-Vektor, KI-Output ungeprüft in Actions? |
| `architecture` | Architektur-Integrität | God-Services >1000 Z.? N+1 auf Haupt-Listen? Fehlende FKs/Composite-Indexe (tenant_id,…)? Dual-Write ohne TX/Outbox? Doppelte Wahrheit (driftende Berechnung)? Migrations-Disziplin? Zyklische Imports/Layer-Verletzung? **Supply-Chain:** `npm audit` high/critical, Lockfile-Integrität, gepinnte kritische Deps? |

Andere Profile (`general`, `data-integrity`, `frontend`, `api-contract`) definieren ihre eigene Linsen-Untermenge nach demselben Muster.

---

## 5. Adversariales Refute-Verify (Engine-Phase 2) — der Codex-Ersatz

Jedes frische, deduplizierte Finding wird von **unabhängigen Verifier-Agents in frischem Kontext** geprüft. Sie sehen **nur den Claim** (Datei, Zeile, Repro, Impact) — **nie die Herleitung des Finders** (Anti-Anchoring, „Red-Team-auf-Spec"). Default-Haltung: `isReal=false`, bis der Bug selbst im Code belegt ist.

### 5.1 Perspektiv-Diversität statt Modell-Diversität
Statt N identischer Refuter bekommt jeder Verifier eine **andere Rolle**:
- **Falsifizierer** — sucht aktiv Guards/Validierung/Constraints/Transaktionen, die den Pfad abfangen.
- **Angreifer/Exploiter** — bestätigt nur bei konkret herleitbarem Auslöse-Pfad (Request/Timing).
- **Kontext-Prüfer** — prüft „schon gefixt / Duplikat / unerreichbar / falsche Severity" über Caller & Middleware-Kette.

### 5.2 Risikoskalierte Verifier-Anzahl & strikte Mehrheit
- **S** → 3 Verifier · **A** → 2 · **B/C/D** → 1. (Die Anzahl richtet sich nach der vom Finder **behaupteten** Severity; ein grob unterschätztes S bekäme nur 1 Verifier. Gegenmittel: Finder-Prompt verlangt konservative — eher zu hohe — Severity, und Verifier dürfen hochstufen. Bewusste Design-Grenze, kein Bug.)
- **Strikte Mehrheit:** `realVotes > votes/2` ⇒ `confirmed`. Patt (1:1) ⇒ `plausible` (nicht fixen, nächste Runde re-verify). Kein `real`-Votum ⇒ `refuted`. Alle Verifier gescheitert ⇒ `unverified` (nicht still verwerfen).
- **Severity** = strengste Verifier-Korrektur. **fixComplexity** = höchste. **domain** = konservativste (ein `handoff-*` genügt für Handoff).
- Bei **S** zusätzlich: mindestens ein Verifier muss einen **konkreten Exploit-/Repro-Pfad** benennen, sonst Downgrade auf `plausible`.

### 5.3 Autonomie-Gating (domain-Enum)
| domain | Bedeutung |
|---|---|
| `auto-fix-safe` | isolierter FE/Util-Fix ohne Server-/Security-/Schema-Effekt → NS fixt autonom auf dem Branch |
| `auto-fix-backend` | klar begrenzter Backend-Fix (Guard, Filter, Validierung, Parametrisierung) → NS fixt autonom |
| `handoff-shared-core` | Shared-Core (globaler State/Client) → Empfehlung + kleiner Fix nur mit Regression-Test |
| `handoff-security-design` | Auth-/Crypto-/Rechte-Modell-Änderung → nur Empfehlung/ADR |
| `handoff-architecture` | Multi-Tenancy/Architektur/Migration → nur Empfehlung/ADR (globale STOPP-Regel) |

---

## 6. Phasen pro Runde (Hauptsession-Orchestrierung)

Die Engine liefert §4+§5. Die Hauptsession führt drumherum:

1. **INIT & SCOPE** — Repo/Stack/Entry-Points/Migrations-Stand laden; Stufe + Linsen dieser Runde wählen; Audit-Branch anlegen/wechseln; `scopeNote` + `knownBacklog` (aus Backlog-Datei) zusammenstellen. **Optional (T1):** kostenloser `/local`-qwen/deepseek-Datei-Triage-Scan zur Hotspot-/Kandidatenauswahl (größte/heißeste Dateien, Vorrunden-Findings + Impact-Nachbarn) — Ergebnis fließt in `scopeNote`. Kein Pflicht-Schritt; die Engine-Finder tragen die Entdeckung.
2. **DISCOVERY + VERIFY** — `Workflow({ scriptPath: 'ns-round-engine.mjs', args: {...} })`. Ergebnis: `confirmed`/`plausible`/`refuted`/`unverified` + Severity-/Konvergenz-Zähler.
3. **PLAN & BACKLOG** — bestätigte Findings in `backlog.md` schreiben (Root-Cause + Akzeptanzkriterium + Status + domain + fixComplexity), sortiert nach Severity S→A→B→C→D (wie die Engine liefert). **Fix-Abarbeitungsreihenfolge** bleibt S→A→B→D→C (D-Edge-Handling vor reiner C-Code-Qualität), da D oft funktionale Lücken sind.
4. **PATTERN-EXTRAPOLATION** (§8) — je bestätigtem Finding codebase-weit suchen; neue Instanzen als Findings (durchlaufen ebenfalls Verify in der nächsten Engine-Runde oder inline bei trivialer Sicherheit).
5. **FIX-BATCH** — nur `confirmed`, Severity ≥ `severityFloor`, domain `auto-fix-*`. Batches: gleiche Datei/Root-Cause zusammen, max. 5 Findings, S isoliert. Root-Cause-Fix, minimal invasiv, Test der den Befund abdeckt.
6. **VERIFY-GATE** — Build + Tests (projekt-spezifische Kommandos, §10). FAIL ⇒ Batch-Rollback, Status `fix-blocked`. Impact-Graph-Nachbarn auf Regression prüfen.
7. **COMMIT & REPORT** — atomare Commits (was + warum), Runden-Protokoll fortschreiben, Konvergenz-Zähler aktualisieren, Push **nur** auf den Audit-Branch (nie main, außer Projekt-Policy erlaubt es explizit).

---

## 7. Finding-Schema & Backlog

Findings sind maschinenlesbar (Engine-Schema): `id, title, severity(S/A/B/C/D), file, line, rootCause, repro, impact, fix, confidence(HIGH/MEDIUM/LOW), domain, fixComplexity`. Der persistente `backlog.md` führt zusätzlich **Akzeptanzkriterium** (konkret, testbar: die Bedingung, unter der der Befund nicht mehr existiert) und **Status**:

```
proposed → confirmed → fixed → verified
              ↘ plausible → (nächste Runde re-verify)
              ↘ refuted
   fixed ↘ fix-blocked (Build/Test rot)
```

**Root-Cause** erklärt das *Warum*, nicht das *Was*. Bekannte Findings (`isKnown`/Backlog-Match) werden nie neu gemeldet.

---

## 8. Pattern-Extrapolation (der Multiplikator)

Sobald ein Finding `confirmed` ist: (1) Muster abstrahieren (z. B. „fehlender tenant_id in JOIN"), (2) codebase-weit via Grep/Glob/Agent suchen, (3) jeden Treffer kurz auf gleichen Kontext prüfen — nur echte Kontext-Matches werden Findings (gleiche Severity, `extrapolatedFrom`=Parent), Rest als „Near-Miss" notiert, (4) neue Findings durchlaufen denselben Verify-Prozess. Das verhindert, dass derselbe Bug-Typ in Folgerunden wieder auftaucht.

---

## 9. Runden-Protokoll & Resume

Pro Runde ein Abschnitt in `_reports/ns-<datum>-<fokus>.md` (oder `report_dir/round-<N>.md`): Meta (Datum, Stufe, Linsen, Branch, Commits), Summary-Tabelle (raw/known-gefiltert/dedup/confirmed/plausible/refuted/fixed/fix-blocked), Findings-Details, Fix-Tabelle (Batch/Findings/Files/Build/Test/Commit), Konvergenz-Zähler und **Resume-Anleitung** (Branch, offene `plausible`/`fix-blocked`, nächste Stufe, Guardrails). Zusätzlich pro Runde persistieren: **kumulativ gelaufene Lens-Keys** (Vereinigung aller bisherigen `engine.lensKeys`) — daraus ist `min_rounds` (§3) auch nach einem Resume rekonstruierbar. Ein Mensch muss aus `git log` + Report den Zustand rekonstruieren können.

---

## 10. Build/Test-Gate & Projekt-Policy (parametrisch)

Build-/Test-Kommandos, Push-Ziel und Branch-Policy kommen **aus dem Projekt** (`CLAUDE.md`/Memory), nie hardcodiert:
- **Build/Test:** die im Projekt definierten Kommandos (z. B. Backend `tsc --noEmit` + `vitest run`, Frontend `tsc -b` + `vitest run`). FAIL ⇒ Rollback.
- **Push-Policy:** Repos mit Auto-Deploy-auf-main (z. B. Pangea/Railway) ⇒ **niemals** NS auf main; nur Audit-Branch + PR. Repos mit direktem main-Workflow nur, wenn die Projekt-Policy es ausdrücklich sagt.
- **Migrations/Schema:** nur über nummerierte Migration; datenverändernde Migration nie autonom ausführen (Handoff).

---

## 11. Abschluss (nach Konvergenz oder max_rounds)

Finaler Report (`ns-<datum>-<fokus>-final.md`): Executive Summary, Runden-Kurzprotokoll, Severity-Verteilung, offene Items (Handoff: `plausible`/`fix-blocked`/`handoff-*` mit „was ist nötig"), Branch-/Commit-Liste, Merge-Empfehlung (PR, nie Auto-Merge), Pattern-Lexikon der wiederkehrenden Muster. Selbst-Check: jedes `confirmed` hat Root-Cause + Akzeptanzkriterium; jedes `fixed` hat grünen Build+Test; Guardrails nie verletzt; keine Secrets im Output; Konvergenz nachweisbar. **Memory-Update** (Projektstand + nachhaltige Learnings) ist Pflicht.

---

## 12. Codex-Reaktivierung (optional, wenn Credits zurück)

Codex ist seit 24.08.2026 deaktiviert (keine Credits) — NS v4 läuft vollständig ohne. Zum Wieder-Einschalten als **echtes Fremdmodell im Verifier-Panel** (Stand `feedback_codex_disabled.md`):
1. OpenAI-Credits aufladen; Live-Test `cd /tmp && codex exec --skip-git-repo-check "sag OK"` muss antworten.
2. `feedback_codex_disabled`-Sperre lösen; `exit 0` aus `~/.claude/codex-auto-trigger.sh` entfernen; `enabledPlugins."codex@openai-codex"` in `settings.json` auf true.
3. CLAUDE.md-Hooks #2 (3+ Dateien → `/codex:review`) und #3 (Security-Datei → `/codex:adversarial-review`) reaktivieren.
Danach ersetzt Codex bei **S**-Findings 1 der Selbst-Verifier (wird ein Voter unter mehreren, **kein alleiniges Gate**). Strikte Mehrheit und risikoskalierte Anzahl bleiben unverändert.

---

## 13. Aufruf & Motor-Kontrakt

**Trigger** `ns <projektpfad> [profil] [notiz]` startet den Zyklus. Pro Runde ruft die Hauptsession die Engine:

```
Workflow({
  scriptPath: '<ns-framework>/ns-round-engine.mjs',
  args: {
    repo: '<projektpfad>',
    projectBrief: '<Stack, Code-Orte, Aliase, Ignorier-Pfade, Besonderheiten>',
    lenses: [ { key, title, instruction }, ... ],   // aus §4.1 instanziiert
    round: <N>, stage: 'SUBTIL',
    scopeNote: '<Bereiche/Ausschlüsse dieser Runde>',
    knownBacklog: [ '<bekannte Findings/Empfehlungen>' ],
    guardrails: [ 'nie auf main pushen', 'Architektur nur als Empfehlung', ... ],
    maxFindingsPerLens: 7
  }
})
```

Rückgabe: `{ round, stage, raw, knownFiltered, dedupedCount, confirmed[], plausible[], refuted[], unverified[], severityCounts, confirmedCountTotal, newConfirmedCount, lensKeys[], perLens }`. Die Engine liefert `newConfirmedCount` **bereits auf Severity ≥ B gefiltert** — dieser Wert treibt den Konvergenz-Zähler (§3); `confirmedCountTotal` + `severityCounts` sind fürs Reporting. Die Hauptsession übernimmt Fix, Gate, Commit, Report und akkumuliert `lensKeys` für `min_rounds`.

---

## 14. Self-Evolve (nach Abschluss)

Kurze interne Selbst-Diagnose (kein rituelles Meta-WebSearch): Welche Linsen hatten hohe Confirmed-Rate → beibehalten/vertiefen. Welche produzierten viele Refuted → Prompt schärfen oder streichen. Neue bewährte Check-Items in die Lens-Bibliothek. Bei nachhaltigem Prozess-Learning: dieses `ns.md` + `CHANGELOG.md` aktualisieren, committen, pushen (dieses Repo ist die einzige Wahrheitsquelle; `feedback_nachtschicht.md` verweist nur noch hierher).

---

*NS v4 — konvergent, adversarial, Codex-unabhängig, parametrisch. Eine Engine, ein Masterprompt, ein Ort.*
