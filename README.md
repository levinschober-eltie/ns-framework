# NS Framework

Self-improving autonomous deep-work cycle for Claude Code.

## Was ist NS? (v4)

Ein **konvergenter, adversarialer** Deep-Audit-Zyklus, der jedes Projekt systematisch durchhärtet. Kern:
- **Multi-Lens Discovery** über die generische Engine `ns-round-engine.mjs` (Workflow-Tool) — parallele read-only Finder, eine Linse pro Angriffsfläche.
- **Adversariales Refute-Verify** je Finding — perspektiv-diverse Verifier (Falsifizierer/Angreifer/Kontext-Prüfer), strikte Mehrheit, risikoskaliert (S→3, A→2, B/C/D→1). Ersetzt das alte Codex-Gate; läuft Codex-unabhängig.
- **Konvergenz-Exit** statt fixer Rundenzahl: 2 cleane Runden in Folge (kein bestätigtes Finding ≥ B), mit Hardening-Vorstufe und Min-/Max-Grenzen.
- **Autonomie-Gating**: Verifier klassifiziert `auto-fix-*` (NS fixt selbst auf dem Branch) vs. `handoff-*` (Empfehlung/ADR).
- **Pattern-Extrapolation**, Finding-Backlog mit Root-Cause + Akzeptanzkriterium, Report + Resume.

`ns.md` = Masterprompt (Prozess + Lens-Bibliothek). `ns-round-engine.mjs` = generischer Motor (Repo/Brief/Linsen/Guardrails als `args`).

**Das Besondere:** Self-Evolve (§14) nach jedem Lauf verbessert Framework + Lens-Bibliothek. Jede Anwendung macht NS besser.

## Setup

### Option 1: Globaler Slash Command (empfohlen)

Symlink in dein `~/.claude/commands/` Verzeichnis:

```bash
mkdir -p ~/.claude/commands
ln -sf /path/to/ns-framework/ns.md ~/.claude/commands/ns.md
```

Danach in jeder Claude Code Session: `/ns` tippen.

### Option 2: Pro Repo

Symlink in ein spezifisches Repo:

```bash
mkdir -p .claude/commands
ln -sf /path/to/ns-framework/ns.md .claude/commands/ns.md
```

## Verwendung

```
/ns [projektpfad] [fokus-bereiche]
```

Beispiele:
- `/ns ~/projects/my-app` — Vollaudit
- `/ns ~/projects/my-app security,performance` — Fokus auf Security + Performance

## Framework verbessern

Nach jeder NS-Anwendung: Verbesserungen an `ns.md` committen und pushen.
Die Self-Evolve Phase (Phase 9) identifiziert automatisch was besser werden kann.

**Workflow:**
1. NS laufen lassen
2. Phase 9 identifiziert Verbesserungen am Prozess
3. `ns.md` im ns-framework Repo updaten
4. Commit + Push
5. Alle Collaborator profitieren beim nächsten Pull

## Contributors

- Levin Schober (@levinschober-eltie)
- Tsogt (@tsogt)
