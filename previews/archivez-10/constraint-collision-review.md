[← All ten covers](README.md) · [Art direction](ART-DIRECTION.md)

# Constraint Collision Review

**Catch incompatible requirements before anyone builds.**

<img src="../../products/constraint-collision-review/cover.webp" alt="Constraint Collision Review cover" width="320" height="480">

Find the requirements that cannot hold together. Show a concrete counterexample, separate collisions from unknowns and make the owner’s trade-off explicit.

## Key Points

- Trace requirements to exact clauses.
- Compare requirements in shared scope.
- Show a concrete impossible instance.
- Separate collisions from unknowns.
- Keep trade-offs with the owner.

> **Example:** Keep audit logs for at least 60 full days and delete every log after 30 days, same dataset and clock. Days 31–60 are impossible to satisfy; the owner must decide what can change.
>
> Illustrative, not a measured result.

<details>
<summary>Overview</summary>

**Best for:** Product teams reviewing requirements before build.  
**Use it when:** An interface is required to both reveal and never expose the same identifier to the same role.  
**What you get:** A register of constraints, concrete examples of contradictions and a decision queue with traceable resolution options.

</details>
<details>
<summary>How it works</summary>

| | |
| --- | --- |
| **Input** | The exact requirements, their scopes and any confirmed precedence. Include units, actors, timings and exceptions where known. |
| **Method** | Compare constraints only where they overlap. Classify collisions by evidence and find the smallest conflict set you can demonstrate. |
| **Output** | A register of constraints, concrete examples of contradictions and a decision queue with traceable resolution options. |
| **Limits** | Does not run benchmarks, choose which requirement wins or certify compliance. |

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

**Does it run tests?** No. Acceptance Criteria Builder specifies checks after the trade-off is settled.

**Can it tell me which requirement wins?** Only if your source explicitly gives precedence.

**Does it certify compliance?** No. It describes contradictions under the supplied facts.

</details>
