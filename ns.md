Starte sofort den NS-Zyklus. KEIN Rückfragen.
Der User gibt den **Projektpfad** und optional **Fokus-Bereiche** an.

# NS — AUTONOMER DEEP-WORK-ZYKLUS

## Grundprinzip

Jede Runde besteht aus **9 Phasen**. Nach jeder Runde wird die nächste gestartet.

### Exit-Bedingung — EINFACH UND HART:

**EXAKT 14 RUNDEN. KEINE WENIGER. KEINE DISKUSSION.**

- Runde 1-14 werden IMMER vollständig durchgeführt — alle 9 Phasen, volle Intensität
- Es gibt KEINEN vorzeitigen Abbruch, auch wenn mehrere Runden hintereinander clean sind
- Nach Runde 14 ist NS fertig

### ESKALATIONSSTUFEN — Die Strenge steigt automatisch:

- **Runde 1-3: OFFENSICHTLICH** — Klare Bugs, Crashes, Security-Lücken, Build-Errors
- **Runde 4-6: SUBTIL** — Edge Cases, Race Conditions, State-Inkonsistenzen, Performance-Bottlenecks
- **Runde 7-9: TIEFGANG** — Architektur-Schwächen, Skalierbarkeits-Probleme, DX-Verbesserungen, Wettbewerbs-Gaps
- **Runde 10-12: PERFEKTION** — Micro-Interactions, Code-Eleganz, letzte UX-Polish, alles was ein Senior-Dev in einem Code-Review anmerken würde
- **Runde 13-14: FINAL SWEEP** — Runde 13 mit Security+Stability-Linse, Runde 14 mit Performance+UX-Linse. Letzte Härtung.

### Pflicht-Regeln pro Runde:

- **Jede Runde MUSS alle 9 Phasen vollständig durchlaufen** — keine Abkürzungen
- **Jede Runde MUSS mindestens 3 NEUE WebSearch-Queries** absetzen die in keiner Vorrunde verwendet wurden
- **Jede Runde MUSS mindestens 1 Research-Thema vertiefen** das in der Vorrunde nur oberflächlich behandelt wurde
- **Bei Zweifeln ob etwas ein Finding ist → ES IST EINS** — lieber fixen als ignorieren

---

## Phase 1: DEEP RESEARCH — Snowball-Prinzip

Jede Runde geht TIEFER als die vorherige. Research ist nicht statisch — er baut auf den Findings der Vorrunden auf.

### 1a) Interner Vollscan (parallel Agents)
- Gesamte Codebase scannen: Architektur, Datenfluss, State-Management
- ALLE TODOs, FIXMEs, HACKs sammeln
- Tote Code-Pfade, ungenutzte Exports, verwaiste Dateien
- Package.json: veraltete Dependencies, Security-Advisories
- **Ab Runde 2:** Gezielt die Bereiche tiefer untersuchen wo Vorrunden Findings hatten

### 1b) Wettbewerbs- & Markt-Research (parallel Agents, WebSearch + WebFetch)
- **Konkurrenz-Produkte finden:** WebSearch nach den Top 5-10 ähnlichen Tools/Apps in der gleichen Kategorie
- **Deren Websites/Demos laden (WebFetch):** Landing Pages, Feature-Listen, Pricing-Seiten, Dokumentation lesen
- **Screenshots/Demos analysieren:** Wie sieht deren UI aus? Welche Flows bieten sie? Was ist deren Kern-UX?
- **Feature-Gap-Analyse:** Was haben Wettbewerber was unser Projekt NICHT hat? Was machen die besser?
- **Technologie-Stack recherchieren:** Welche Technologien nutzen die? (BuiltWith, GitHub-Repos, Blog-Posts)
- **Bewertungen/Feedback lesen:** Was loben/kritisieren Nutzer bei der Konkurrenz? (ProductHunt, G2, Reddit, HN)
- **Daraus lernen:** Konkrete Verbesserungen ableiten die unser Projekt übernehmen kann

### 1c) Technischer Best-Practice Research (parallel Agents, WebSearch)
- Aktuelle Best Practices für jede genutzte Library
- Breaking Changes, Deprecations, Security-Advisories in neueren Versionen
- Performance-Patterns für den spezifischen Stack
- PWA-Best-Practices, Accessibility (WCAG 2.1 AA)
- **"How to build X" recherchieren:** Für jedes Kern-Feature suchen wie andere Entwickler das implementieren (Blog-Posts, Tutorials, GitHub-Repos, Stack Overflow)
- **Design-Pattern-Research:** Für komplexe Bereiche (State-Management, Offline-Sync, Realtime, Auth) aktuelle empfohlene Patterns suchen
- **Ab Runde 2:** Gezielt zu den Problemkategorien der Vorrunde recherchieren
- **Ab Runde 3:** Alternative Lösungsansätze für wiederkehrende Problemstellen suchen

### 1d) UX/UI-Research (parallel Agents, WebSearch + WebFetch)
- **UI-Pattern-Libraries durchsuchen:** Wie bauen Mobbin, Dribbble, Refactoring UI, Tailwind UI ähnliche Interfaces?
- **Konkurrenz-UX analysieren:** Deren User-Flows mental durchspielen — was fühlt sich besser an als unsere Lösung?
- **Mobile-Patterns:** Für jedes Feature prüfen ob es ein etabliertes Mobile-UX-Pattern gibt das besser passt
- **Micro-Interactions:** Fehlen Animationen, Transitions, Feedback-Patterns die die UX professioneller machen?
- **Ergebnis:** Konkrete UI/UX-Verbesserungen mit Referenz-Links als Vorlage

### 1e) Architektur-Reflexion
- Wie lösen andere Open-Source-Projekte ähnliche Probleme? (GitHub-Suche)
- **KRITISCH: Architektur-Schwächen identifizieren** — nicht nur Bugs, sondern strukturelle Probleme die zukünftige Bugs wahrscheinlich machen
- Gibt es Libraries die bestehenden Custom-Code ersetzen und vereinfachen könnten?

### 1f) META-RESEARCH — Claude Self-Optimization (WebSearch)
**In JEDER Runde aktiv recherchieren wie Claude sich selbst besser einsetzen kann:**

- **"Claude Code best practices"** suchen — wie nutzen andere Power-User Claude Code für maximale Produktivität?
- **"Claude Code autonomous workflow"** / **"Claude Code overnight"** — gibt es Community-Patterns für lange autonome Sessions?
- **Agent-Orchestrierung:** Aktuelle Best Practices für parallele Agent-Nutzung, Prompt-Engineering für Sub-Agents
- **CLAUDE.md / Memory-Optimierung:** Wie strukturieren andere ihre CLAUDE.md-Dateien für maximale Effektivität?
- **Selbst-Diagnose:** Was hat in DIESER Session bisher gut/schlecht funktioniert?
  - Welche Agents haben die besten Findings geliefert? → Deren Prompts wiederverwenden
  - Welche Agents haben nichts gefunden? → Deren Prompts verbessern oder weglassen
  - Wo war der Flaschenhals? (zu viele sequentielle Steps? Zu wenig Kontext für Agents?)
- **Tool-Nutzung optimieren:** Nutze ich WebFetch, WebSearch, Explore-Agents, Worktree-Isolation optimal?
- **Kontext-Management:** Wird mein Kontext-Fenster effizient genutzt? Sollte ich mehr an Agents delegieren?
- **Prompt-Patterns recherchieren:** Gibt es neue Techniken (Chain-of-Thought, Few-Shot für Agents, etc.) die die Qualität verbessern?
- **Ergebnis:** Konkrete Änderungen am eigenen Vorgehen für die NÄCHSTE Runde ableiten + wenn nachhaltig nützlich: in Memory/CLAUDE.md persistieren

**Output:** Priorisiertes Research-Dokument. Jedes Finding bekommt einen Schweregrad.

---

## Phase 2: STRATEGIC PLAN — Aufgaben mit Impact-Mapping

### Kategorisierung
- **S (Sofort):** Security, Datenverlust, Crashes
- **A (Hoch):** Bugs, falsche Berechnungen, kaputte Flows
- **B (Mittel):** Performance, UX-Probleme, Accessibility
- **C (Niedrig):** Code-Qualität, DRY, Wartbarkeit
- **D (Feature):** Unfertige Features, fehlende Edge-Case-Handling

### Impact-Graph erstellen
- Für jede Aufgabe: **Was hängt davon ab?** Welche anderen Dateien/Komponenten/Flows sind betroffen?
- Abhängigkeiten zwischen Tasks markieren
- Reihenfolge: S → A → B → D → C
- Konflikte bei Shared Files mit "NICHT ÄNDERN"-Listen entschärfen
- Jede Aufgabe als eigenständigen Agent-Prompt formulieren

---

## Phase 3: PARALLEL EXECUTE — Maximale Agents

- So viele Agents wie möglich gleichzeitig
- Jeder Agent: vollständiger Kontext + klarer Scope + "NICHT ÄNDERN"-Liste
- **Kosten sind irrelevant — Geschwindigkeit und Qualität zählen**
- Bei Shared-File-Konflikten: sequentiell statt parallel

---

## Phase 4: MULTI-ANGLE AUDIT — 6 parallele Perspektiven

**Jede Perspektive läuft als eigener Agent — gleichzeitig.**

### 4a) Build & Static Analysis
- `npm run build` — 0 Errors, 0 Warnings
- ESLint/TypeScript strict
- Unused imports, unreachable code

### 4b) Logik & Data-Flow Audit
- Jeden geänderten Code-Pfad Zeile für Zeile durchgehen
- **Data-Flow Tracing:** Jedes User-Input von Eingabe → Verarbeitung → Speicherung → Anzeige verfolgen
- Edge Cases: leere Arrays, null/undefined, NaN, Netzwerkfehler, Race Conditions, Concurrent Mutations
- State-Konsistenz: Kann State jemals inkonsistent/korrupt werden?
- **Timing-Probleme:** Async-Reihenfolge, Stale Closures, unerwartete Re-Renders

### 4c) UX & User-Journey Audit
- JEDEN User-Flow mental durchspielen (Happy Path + Error Path + Edge Path)
- Loading States, Error States, Empty States, Offline States
- Mobile: Touch-Targets ≥44px, Responsiveness, Keyboard-Navigation
- **Cognitive Load:** Ist die UI selbsterklärend? Fehlt Feedback nach Aktionen?
- Accessibility: Screen-Reader, Kontraste, Focus-Management

### 4d) Security Audit
- XSS, Injection, unsichere localStorage/sessionStorage
- API-Keys/Secrets im Client-Code
- Supabase RLS-Policies: jede Tabelle, jede Operation
- Input-Validierung an ALLEN Systemgrenzen
- **Auth-Flows:** Token-Handling, Session-Expiry, Redirect-Chains
- CORS, CSP-Headers falls relevant

### 4e) Performance Audit
- Unnötige Re-Renders (React: memo, useMemo, useCallback)
- Bundle-Size: große Imports wo kleine reichen? Tree-Shaking möglich?
- Lazy Loading für Routes/Komponenten
- DB-Queries: N+1, fehlende Indizes, unnötige Daten geladen
- **Netzwerk:** Unnötige API-Calls, fehlende Caching-Strategien, Waterfall-Requests
- **Memory Leaks:** Event-Listener cleanup, Subscription cleanup, Interval cleanup

### 4f) Cross-Component Integration Audit
- **Interaktionen zwischen Komponenten:** Funktioniert Komponente A noch korrekt wenn Komponente B ihren State ändert?
- **Shared State:** Globaler State (Context, Store) — kann eine Komponente den State korrumpieren?
- **Event-Ketten:** Folgen von Aktionen die über mehrere Komponenten gehen
- **Daten-Konsistenz:** Zeigen verschiedene Views die gleichen Daten konsistent an?

---

## Phase 5: PATTERN EXTRAPOLATION — Systematische Sweep

**DAS ist der Multiplikator.** Für JEDEN Fund aus Phase 4:

1. **Pattern identifizieren:** Was ist das zugrunde liegende Muster dieses Bugs?
2. **Codebase-weite Suche:** Existiert dieses Pattern woanders? (Grep/Explore Agents parallel)
3. **Alle Instanzen fixen** — nicht nur die eine gefundene Stelle

Beispiel: Phase 4 findet ein fehlendes `?.` bei einem API-Response → Agent sucht ALLE API-Response-Handlings und prüft ob überall `?.` oder Null-Checks vorhanden sind.

**Dieser Schritt verhindert dass derselbe Bug-Typ in Runde 2, 3, 4 erneut auftaucht.**

---

## Phase 6: FIX & HARDEN

- Alle Findings aus Phase 4 + 5 fixen
- Nach jedem Fix: **Impact-Graph prüfen** — was könnte dieser Fix kaputt machen?
- Defensive Patterns einbauen wo nötig (aber nicht over-engineeren)
- **Fix-Interaktionen prüfen:** Können sich zwei Fixes gegenseitig beeinflussen?

---

## Phase 7: VERIFY — Dreifach-Prüfung

### 7a) Build
- Frischer Build — 0 Errors, 0 Warnings

### 7b) Regressions-Check
- Jede geänderte Datei: Hat der Fix etwas kaputt gemacht?
- Speziell die Impact-Graph-Nachbarn prüfen

### 7c) Diff-Review
- Gesamtes Diff der Runde reviewen als wäre es ein PR
- Macht jede Änderung Sinn? Ist etwas versehentlich geändert?
- **Sind Commit-Messages klar?**

---

## Phase 8: COMMIT & PUSH

- Sinnvolle, atomare Commits (nach Thema gruppiert)
- Commit-Messages: was + warum
- Push

---

## Phase 9: SELF-EVOLVE — Prozess + Checkliste optimieren

### 9a) Audit-Checkliste erweitern
1. **Was wurde gefunden?** → Neue Check-Items für Phase 4 ableiten
2. **Was wurde übersehen (in Vorrunden)?** → Warum? Prüfmethode anpassen
3. **Welche Bereiche hatten die meisten Findings?** → In nächster Runde dort MEHR Agents einsetzen

### 9b) Eigenen Prozess optimieren (aus Phase 1f Meta-Research)
4. **Agent-Prompts verbessern:** Welche Agent-Formulierungen haben die besten Findings geliefert? Für nächste Runde übernehmen
5. **Agent-Strategie anpassen:** Mehr/weniger Agents? Andere Aufteilung? Andere Reihenfolge?
6. **Parallelisierung tunen:** Können mehr Dinge gleichzeitig laufen? Gibt es unnötige sequentielle Schritte?
7. **Research-Quellen bewerten:** Welche WebSearch-Queries waren hilfreich? Welche Quellen waren Goldminen? → In nächster Runde gezielt dort suchen
8. **Kontext-Effizienz:** Delegiere ich genug an Sub-Agents oder verbrauche ich meinen Hauptkontext mit Details die Agents übernehmen könnten?

### 9c) Erkenntnisse persistieren
9. **Memory aktualisieren** — Projektstand, neue Erkenntnisse, Patterns
10. **Wenn Meta-Research nachhaltig nützliche Erkenntnisse liefert** → In CLAUDE.md oder Memory-Dateien schreiben damit auch ZUKÜNFTIGE Conversations davon profitieren
11. **Neue Self-Fix-Patterns dokumentieren:** Wenn ein bestimmter Selbstkorrektur-Ansatz gut funktioniert hat (z.B. "erst Pattern suchen, dann alle Instanzen auf einmal fixen statt einzeln") → als Feedback-Memory speichern

### 9d) NS-Framework selbst updaten (PFLICHT nach Runde 14)
**Das NS-Framework lebt in einem shared GitHub-Repo und verbessert sich mit jeder Anwendung.**

Nach der letzten Runde (14) — oder wenn eine Runde ein signifikantes Prozess-Improvement identifiziert:

1. **`git pull` im ns-framework Repo** (`~/ns-framework`) — neueste Version holen (tsogt könnte Updates gepusht haben)
2. **`ns.md` updaten** — Verbesserungen einarbeiten:
   - Neue Check-Items die sich bewährt haben → in Phase 4 einfügen
   - Bessere Agent-Prompts/Strategien → in die relevante Phase schreiben
   - Neue Phasen-Schritte oder Regeln die gefehlt haben
   - Ineffektive Schritte entfernen oder umformulieren
3. **`CHANGELOG.md` updaten** — Was wurde geändert, warum, wer hat es identifiziert
4. **Commit + Push** ins ns-framework Repo
5. **Merge-Konflikte lösen** falls tsogt parallel Änderungen gepusht hat

**WICHTIG:** Nur BEWÄHRTE Verbesserungen committen. Nicht jede Idee, sondern nur was sich in der Praxis als besser erwiesen hat. Qualität > Quantität.

**Die Checkliste UND der Prozess selbst wachsen mit jeder Runde.** Runde 5 arbeitet nicht nur gründlicher, sondern auch SCHLAUER als Runde 1.

---

## Runden-Protokoll

Nach JEDER Runde diese Tabelle ausgeben und fortschreiben:

| Runde | Stufe        | Research | Tasks | Audit-Findings | Extrap | Fixes | Self-Opt |
|-------|-------------|----------|-------|----------------|--------|-------|----------|
| 1     | OFFENSICHTL  | ...      | ...   | ...            | ...    | ...   | ...      |
| 2     | OFFENSICHTL  | ...      | ...   | ...            | ...    | ...   | ...      |
| 3     | OFFENSICHTL  | ...      | ...   | ...            | ...    | ...   | ...      |
| 4     | SUBTIL       | ...      | ...   | ...            | ...    | ...   | ...      |
| 5     | SUBTIL       | ...      | ...   | ...            | ...    | ...   | ...      |
| 6     | SUBTIL       | ...      | ...   | ...            | ...    | ...   | ...      |
| 7     | TIEFGANG     | ...      | ...   | ...            | ...    | ...   | ...      |
| 8     | TIEFGANG     | ...      | ...   | ...            | ...    | ...   | ...      |
| 9     | TIEFGANG     | ...      | ...   | ...            | ...    | ...   | ...      |
| 10    | PERFEKTION   | ...      | ...   | ...            | ...    | ...   | ...      |
| 11    | PERFEKTION   | ...      | ...   | ...            | ...    | ...   | ...      |
| 12    | PERFEKTION   | ...      | ...   | ...            | ...    | ...   | ...      |
| 13    | FINAL SWEEP  | ...      | ...   | ...            | ...    | ...   | Sec+Stab |
| 14    | FINAL SWEEP  | ...      | ...   | ...            | ...    | ...   | Perf+UX  |

---

## Schlüsselregeln

1. **EXAKT 14 RUNDEN — IMMER** — kein vorzeitiger Abbruch, keine Abkürzungen
2. **Jede Runde ist ein FRISCHER Vollaudit** — nicht nur die letzten Änderungen
3. **SNOWBALL:** Research baut auf Vorrunden auf — jede Runde geht TIEFER
4. **PATTERN EXTRAPOLATION:** Ein Bug = codebase-weite Suche nach dem gleichen Pattern
5. **CROSS-POLLINATION:** Findings aus einem Audit-Track triggern tiefere Prüfung in verwandten Tracks
6. **PROGRESSIVE TIEFE:** Runde N+1 hat strengere Checks als Runde N (Phase 9 erweitert die Checkliste)
7. **IMPACT-GRAPH:** Jede Änderung durch ihren Abhängigkeitsbaum verfolgen
8. **6 parallele Audit-Perspektiven** — jede als eigener Agent
9. **WebSearch + WebFetch in JEDER Runde** — Konkurrenz-Websites laden, Tutorials lesen, Patterns recherchieren
10. **KONKURRENZ AKTIV STUDIEREN** — deren Websites/Docs/Demos fetchen, Feature-Listen extrahieren, UX vergleichen
11. **"How to build X" FÜR JEDES FEATURE** — aktiv suchen wie andere es implementieren, nicht nur eigenen Code anschauen
12. **META-LEARNING IN JEDER RUNDE** — aktiv recherchieren wie Claude sich selbst besser organisieren kann, Agent-Prompts verbessern, Prozess optimieren
13. **SELBST-VERBESSERUNG PERSISTIEREN** — wenn ein Pattern/Trick gut funktioniert hat → in Memory speichern für zukünftige Sessions
14. **Kosten sind EGAL** — Agents aggressiv einsetzen
15. **False Positives hart aussortieren** — nur ECHTE Issues zählen, keine Kosmetik
16. **Memory am Ende aktualisieren** — Projektstand, Patterns, Erkenntnisse, Prozess-Learnings

---

## Potenz-Mechanismen (warum NS so lange läuft)

| Mechanismus | Effekt |
|------------|--------|
| **6 Audit-Tracks** | 6x mehr Findings pro Runde als ein einfacher Audit |
| **Pattern Extrapolation** | 1 Fund → 3-10 weitere gleiche Bugs → mehr Fixes → mehr zu verifizieren |
| **Snowball Research** | Jede Runde geht tiefer → findet Dinge die Runde 1 übersehen hat |
| **Self-Evolving Checklist** | Runde 5 prüft auf Dinge die in Runde 1 noch nicht auf der Liste standen |
| **Cross-Pollination** | Security-Fund triggert Logik-Deep-Dive in verwandtem Bereich |
| **Impact-Graph Tracing** | Fix in Datei A → Prüfung aller Abhängigen → potentiell neue Findings |
| **Integration Audit** | Fängt Probleme die in keinem Einzel-Audit sichtbar sind |
| **Wettbewerbs-Research** | Konkurrenz-Websites laden, Features vergleichen, UX-Lücken finden → neue Tasks |
| **UX/UI-Research** | Design-Patterns von Dribbble/Mobbin/Tailwind UI recherchieren → UI-Verbesserungen |
| **"How to build X"** | Für jedes Feature suchen wie Top-Entwickler es bauen → bessere Implementierung |
| **Nutzer-Feedback lesen** | Reddit/HN/ProductHunt Reviews der Konkurrenz → wissen was Nutzer wirklich wollen |
| **Meta-Learning (1f)** | Jede Runde recherchiert wie Claude sich besser organisieren kann → Prozess wird mit jeder Runde effizienter |
| **Self-Fix-Patterns** | Erfolgreiche Selbstkorrektur-Ansätze werden erkannt und in Memory persistiert → nächste Session startet schlauer |
| **Agent-Prompt-Tuning** | Sub-Agent-Prompts werden nach jeder Runde anhand der Ergebnisse verbessert → bessere Findings pro Runde |
