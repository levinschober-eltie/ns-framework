# NS Framework

Self-improving autonomous deep-work cycle for Claude Code.

## Was ist NS?

Ein 14-Runden Deep-Work-Zyklus der jedes Projekt systematisch durchhärtet. 9 Phasen pro Runde, 6 parallele Audit-Perspektiven, Snowball-Research, Pattern-Extrapolation.

**Das Besondere:** Phase 9 jeder Runde verbessert das Framework selbst. Jede Anwendung macht NS besser.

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
