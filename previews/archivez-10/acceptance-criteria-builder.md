[← All ten covers](README.md) · [Art direction](ART-DIRECTION.md)

# Acceptance Criteria Builder

**If nobody can observe it, it isn’t a test.**

<img src="../../products/acceptance-criteria-builder/cover.webp" alt="Acceptance Criteria Builder cover" width="320" height="480">

Turn a user story into must-pass checks that say what to set up, what to do and what result to look for.

## Key Points

- Specify observable results.
- Trace every check to a requirement.
- Define fixtures and observation points.
- Keep unapproved edge cases separate.
- Escalate conflicting requirements.

> **Example:** Select February with a February receipt and a March receipt: only February appears in the CSV. A €12 refund must read −12.00 in gross. Whether an empty month gives a CSV header stays open. Tests not run.
>
> Illustrative, not a measured result.

<details>
<summary>Overview</summary>

**Best for:** Product teams, developers and reviewers.  
**Use it when:** A story asks for a date-filtered CSV export but leaves empty-state behaviour unspecified.  
**What you get:** A traceable must-pass checklist, proposed coverage on the side, and questions for the owner.

</details>
<details>
<summary>How it works</summary>

| | |
| --- | --- |
| **Input** | One user story and the confirmed requirements, roles, rules and thresholds that govern it. |
| **Method** | Number requirements and map each to the smallest checks that cover confirmed behaviour. Specify a fixture, action, result and where to observe it. |
| **Output** | A traceable must-pass checklist, proposed coverage on the side, and questions for the owner. |
| **Limits** | Does not execute tests, choose missing thresholds, dictate implementation or certify compliance. |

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

**Can ‘loads quickly’ be a must-pass check?** Not until someone confirms the threshold and test conditions.

**Does it choose column names?** Only if they’re specified; otherwise it describes the observable result.

</details>
