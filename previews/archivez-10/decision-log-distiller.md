[← All ten covers](README.md) · [Art direction](ART-DIRECTION.md)

# Decision Log Distiller

**Find what still stands across conflicting decision records.**

<img src="../../products/decision-log-distiller/cover.webp" alt="Decision Log Distiller cover" width="320" height="480">

Reconcile already-approved decision records. Separate active rules, explicit replacements, scoped exceptions and contradictions that need an owner.

## Key Points

- Cite the record behind each current rule.
- Compare scope before calling a conflict.
- Follow replacement links, not just dates.
- Expose unresolved approvals.
- Keep a compact history beside the current view.

> **Example:** R2 changes domestic returns to 30 days and explicitly replaces R1’s 14-day rule. R3 keeps overseas returns at 14 days. The two current rules apply to different scopes.
>
> Illustrative, not a measured result.

<details>
<summary>Overview</summary>

**Best for:** Project and operations teams reconciling decision records.  
**Use it when:** Two approved handbooks describe the same returns policy differently.  
**What you get:** An as-of register of active decisions, replacement chains, exceptions and unresolved conflicts.

</details>
<details>
<summary>How it works</summary>

| | |
| --- | --- |
| **Input** | Two or more recorded decisions plus any stated authority rules, effective dates or replacement links. |
| **Method** | Compare recorded status and affected scope, then follow explicit supersession. Do not treat newer dates as precedence unless the supplied rules say so. |
| **Output** | An as-of register of active decisions, replacement chains, exceptions and unresolved conflicts. |
| **Limits** | Does not extract approvals from rough minutes, fix the source register or interpret legal precedence. |

**Copy:** Paste the complete activation into a new AI chat. **ZIP:** Attach it and ask the chat to read START.md and MASTER.md, or extract ACTIVATE.md and paste it.

</details>
<details>
<summary>What’s Inside the ZIP</summary>

- `START.md`: Quick start and host requirements
- `MASTER.md`: Operating workflow and decision rules
- `EXAMPLES.md`: Two synthetic fixtures, including a boundary case
- `LICENSE.md`: Usage terms and credits
- `README.md`: Overview, input and expected output
- `MANIFEST.json`: Required files and SHA-256 integrity hashes
- `ACTIVATE.md`: Paste-ready activation with embedded files

</details>
<details>
<summary>Technical Specifications</summary>

Version 0.1.0 · English · ZIP. Text-capable AI chat; ZIP support optional. No external tools required. Conversational workflow, not a native plugin. No runtime claims are made for specific AI products.

</details>
<details>
<summary>License & Credits</summary>

Free for personal, non-commercial use. Preserve copyright and creator attribution. Commercial use or redistribution requires prior permission unless otherwise authorized by law. Copyright 2026 Emanuele BDC / EmaF205.

Made with ♥ in Milan by Emanuele BDC.

</details>
<details>
<summary>FAQ</summary>

**Is this the Decision Log tool?** No. Decision Log extracts decisions from notes; this reconciles already-recorded decisions across versions.

**What if the newer date is obvious?** A later date alone is not replacement unless a supplied authority rule specifically makes it so.

**Does it fix the records?** No. It produces a verification queue.

</details>
