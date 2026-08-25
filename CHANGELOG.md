# NS Framework Changelog

Jede Verbesserung am NS-Framework wird hier dokumentiert. Durch die Self-Evolve Phase (Phase 9) jeder NS-Runde wächst das Framework kontinuierlich.

---

## v4.0.0 — 2026-08-25

**Major-Rewrite** — Levin Schober (Fable 5, autonom). Konsolidiert v1/v2 (`ns.md`), v3 (`feedback_nachtschicht.md`, Memory) und `feedback_convergence_exit.md` zu **einem** Masterprompt + **einer** generischen Engine. Alle dokumentierten Alt-Widersprüche aufgelöst.

### Prozess (ns.md)
- **Konvergenz-Exit ersetzt fixe 14 Runden.** Exit = 2 cleane Runden in Folge (kein bestätigtes Finding ≥ B), mit Hardening-Vorstufe (1. cleane Runde) + Min-Runden (alle Kern-Linsen ≥1×) + Max-Cap 14 als Notbremse. Supersediert die „exakt 14 Runden"-Regel ausdrücklich.
- **Codex-Unabhängigkeit.** Toter GPT-5.4-T3-Tier (Dual-Security, Gate, Rescue) ersetzt durch perspektiv-diverse adversariale Selbst-Verifier. Codex-Reaktivierung als optionaler Anhang (§12).
- **Finder großzügig / Verifier streng** löst „Zweifel→Finding" vs. „False-Positives-raus" auf. Nur adversarial Bestätigtes wird gefixt.
- **Kosten-Doktrin** an globale P0 angeglichen: read-only Discovery/Verify parallel, schreibende Fixes sequentiell.
- **Rituellen Research gestrichen** (WebSearch/Wettbewerb/Meta nur bedarfsgesteuert). T1-lokale-Triage optional statt Pflicht.
- **Lens-Bibliothek** (17 Linsen) aus Security-Standard v1 + Architecture-Standard v1 destilliert; Profil `security-backend`.
- **Autonomie-Gating** über domain-Enum (`auto-fix-*` vs. `handoff-*`).

### Engine (ns-round-engine.mjs, NEU — generisch)
- Repo/Brief/Linsen/Guardrails/Backlog als `args` — kein hardcodierter Pfad/Stack mehr (löst die 3 divergenten Repo-Pfade der Alt-Skripte). cfg-Validierung beim Start.
- Eine Severity-Skala S/A/B/C/D, ein domain-Enum, ein Verdict-Schema mit `fixComplexity` + `exploitPath`.
- Programmatische Dedup (`file::title`) + Backlog-Abgleich (Token-Match) VOR dem Verify-Fanout.
- **Strikte Mehrheit** (`realVotes > votes/2`; Patt ⇒ `plausible`, nie stiller Verwurf → `unverified`-Status). Risikoskalierte Verifier-Anzahl.
- **S-Exploit-Pflicht** programmatisch erzwungen (bestätigtes S ohne benannten Exploit-Pfad → Downgrade `plausible`).
- Konvergenz-Zähler `newConfirmedCount` **auf Severity ≥ B gefiltert** (C/D-Rauschen resettet nicht); `confirmedCountTotal` + `lensKeys` fürs Reporting/min_rounds.
- Severity = strengste Verifier-Korrektur, domain = konservativste.

### Qualitätssicherung
- 3-Linsen-Judge-Panel (Opus): Vollständigkeit / Widerspruchsfreiheit / Codex-freie-Ausführbarkeit. 1 Blocker (fehlender ≥B-Filter) + 3 Major + 4 Minor gefunden und alle behoben.

---

## v1.0.0 — 2026-03-29

**Initial Release** — Levin Schober

- 14-Runden Deep-Work-Zyklus mit 9 Phasen pro Runde
- 6 parallele Audit-Tracks (Build, Logik, UX, Security, Performance, Integration)
- Snowball Research mit progressiver Tiefe
- Pattern Extrapolation: 1 Bug → codebase-weite Suche
- Wettbewerbs- & Markt-Research in jeder Runde
- Meta-Learning: Claude Self-Optimization pro Runde
- Eskalationsstufen: OFFENSICHTLICH → SUBTIL → TIEFGANG → PERFEKTION → FINAL SWEEP
