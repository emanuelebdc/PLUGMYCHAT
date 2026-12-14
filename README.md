# THE DAMN ARCHIVEZ

**No bullshit. Just Portablez.**

[Open the archive](https://archivez.emabdc.uk/) · [Detailed catalog](https://archivez.emabdc.uk/catalog/) · [Make it Portable](tools/make-a-portable/) · [Publishing guide](PUBLISHING.md)

I started saving the workflows I use because I kept losing good work in old chats. Pick a Portable, read its instructions, download the ZIP and open it in a compatible AI chat. Keep a copy and adapt it when you change tools.

## Repository

| Directory | Contents |
| --- | --- |
| [products](products/) | One folder per Portable with source files, cover, metadata and release ZIP |
| [site](site/) | Homepage, detailed catalog, icons, fonts and installable web app |
| [config](config/) | Permanent IDs, categories, releases and editorial data |
| [scripts](scripts/) | Validation and static site generation |
| [tools](tools/) | Converter and original source package |
| [docs](docs/) | Editorial standards and release checks |

Run `node scripts/build-catalog.mjs` and serve `dist` with `python3 -m http.server 8080 -d dist`. Cloudflare builds the published site from GitHub. The repository and Worker retain their original identifiers for existing links.

## Release log

<!-- RELEASES:START -->

**14 December 2026** · 10 new Portables

- [Acceptance Criteria Builder](<https://archivez.emabdc.uk/portable/acceptance-criteria-builder/>)
- [Client Brief Gap Map](<https://archivez.emabdc.uk/portable/client-brief-gap-map/>)
- [Constraint Collision Review](<https://archivez.emabdc.uk/portable/constraint-collision-review/>)
- [Decision Log Distiller](<https://archivez.emabdc.uk/portable/decision-log-distiller/>)
- [Facilitation Run-of-Show](<https://archivez.emabdc.uk/portable/facilitation-run-of-show/>)
- [Objection-to-Exercise](<https://archivez.emabdc.uk/portable/objection-to-exercise/>)
- [Outline-to-Scene Cards](<https://archivez.emabdc.uk/portable/outline-to-scene-cards/>)
- [Scene Promise Audit](<https://archivez.emabdc.uk/portable/scene-promise-audit/>)
- [Source Quote Ledger](<https://archivez.emabdc.uk/portable/source-quote-ledger/>)
- [Voice Constraint Card](<https://archivez.emabdc.uk/portable/voice-constraint-card/>)

<details>
<summary><strong>Earlier releases</strong></summary>

**11 December 2026** · 20 new Portables

- [Author Interview Builder](<https://archivez.emabdc.uk/portable/author-interview-builder/>)
- [Case Study Builder](<https://archivez.emabdc.uk/portable/case-study-builder/>)
- [Course Exercise Builder](<https://archivez.emabdc.uk/portable/course-exercise-builder/>)
- [Decision Log](<https://archivez.emabdc.uk/portable/decision-log/>)
- [Dialogue Subtext Lab](<https://archivez.emabdc.uk/portable/dialogue-subtext-lab/>)
- [Digital Download First-Run Auditor](<https://archivez.emabdc.uk/portable/digital-download-first-run-auditor/>)
- [Ending Payoff Ledger](<https://archivez.emabdc.uk/portable/ending-payoff-ledger/>)
- [First-Click Copy Clinic](<https://archivez.emabdc.uk/portable/first-click-copy-clinic/>)
- [Handoff Brief Builder](<https://archivez.emabdc.uk/portable/handoff-brief-builder/>)
- [Misconception Mapper](<https://archivez.emabdc.uk/portable/misconception-mapper/>)
- [Office Exception Mapper](<https://archivez.emabdc.uk/portable/office-exception-mapper/>)
- [Release Change Impact Mapper](<https://archivez.emabdc.uk/portable/release-change-impact-mapper/>)
- [Reverse Outline Mapper](<https://archivez.emabdc.uk/portable/reverse-outline-mapper/>)
- [Revision Priority Map](<https://archivez.emabdc.uk/portable/revision-priority-map/>)
- [Scene Continuity Check](<https://archivez.emabdc.uk/portable/scene-continuity-check/>)
- [Slide Argument Architect](<https://archivez.emabdc.uk/portable/slide-argument-architect/>)
- [Spreadsheet Assumptions Check](<https://archivez.emabdc.uk/portable/spreadsheet-assumptions-check/>)
- [Synopsis Spine Builder](<https://archivez.emabdc.uk/portable/synopsis-spine-builder/>)
- [Transcript to Chapter](<https://archivez.emabdc.uk/portable/transcript-to-chapter/>)
- [Zero Trust Intake](<https://archivez.emabdc.uk/portable/zero-trust-intake/>)

**7 December 2026** · 1 new Portable

- [Zero Friction](<https://archivez.emabdc.uk/portable/zero-friction/>)

**6 December 2026** · 9 new Portables

- [Bundle Architect](<https://archivez.emabdc.uk/portable/bundle-architect/>)
- [Business DeepScan](<https://archivez.emabdc.uk/portable/business-deepscan/>)
- [Deep Dialogue](<https://archivez.emabdc.uk/portable/deep-dialogue/>)
- [Infographic Studio](<https://archivez.emabdc.uk/portable/infographic-studio/>)
- [Memory Continuity](<https://archivez.emabdc.uk/portable/memory-continuity/>)
- [Repair &amp; Regression](<https://archivez.emabdc.uk/portable/repair-regression/>)
- [Skill to Web App](<https://archivez.emabdc.uk/portable/skill-to-web-app/>)
- [Visual Asset Factory](<https://archivez.emabdc.uk/portable/visual-asset-factory/>)
- [Workshop Lab](<https://archivez.emabdc.uk/portable/workshop-lab/>)

**5 December 2026** · 14 new Portables

- [AI App Finder](<https://archivez.emabdc.uk/portable/ai-app-finder/>)
- [AntiFuffa](<https://archivez.emabdc.uk/portable/anti-fuffa/>)
- [Custom GPT Blueprint](<https://archivez.emabdc.uk/portable/custom-gpt-blueprint/>)
- [Dangerous Prompt Chain Guide](<https://archivez.emabdc.uk/portable/dangerous-prompt-chain-guide/>)
- [Evidence-Based Reasoning](<https://archivez.emabdc.uk/portable/evidence-based-reasoning/>)
- [File Glance](<https://archivez.emabdc.uk/portable/file-glance/>)
- [God Mode](<https://archivez.emabdc.uk/portable/god-mode/>)
- [Idea Mixer](<https://archivez.emabdc.uk/portable/idea-mixer/>)
- [Prompt Optimizer Pro](<https://archivez.emabdc.uk/portable/prompt-optimizer-pro/>)
- [Protocol Router](<https://archivez.emabdc.uk/portable/protocol-router/>)
- [Quality Gate](<https://archivez.emabdc.uk/portable/quality-gate/>)
- [Quiz Factory](<https://archivez.emabdc.uk/portable/quiz-factory/>)
- [SEO Empathizer](<https://archivez.emabdc.uk/portable/seo-empathizer/>)
- [Source Fidelity](<https://archivez.emabdc.uk/portable/source-fidelity/>)

**4 December 2026** · 2 new Portables

- [BDC AI Team Builder](<https://archivez.emabdc.uk/portable/bdc-ai-team-builder/>)
- [BDC Tender Hunters](<https://archivez.emabdc.uk/portable/bdc-tender-hunters/>)

</details>

<!-- RELEASES:END -->

## The Portable catalog

<details>
<summary><strong>Browse all Portable pages and ZIPs</strong></summary>

<!-- PORTABLES:START -->

**56 published Portables** · [Browse in the app](https://archivez.emabdc.uk/)

| Portable | Download |
| --- | --- |
| **[Acceptance Criteria Builder](<https://archivez.emabdc.uk/portable/acceptance-criteria-builder/>)**<br>If nobody can observe it, it isn’t a test. | [ZIP](<https://archivez.emabdc.uk/products/acceptance-criteria-builder/acceptance-criteria-builder.zip>) |
| **[AI App Finder](<https://archivez.emabdc.uk/portable/ai-app-finder/>)**<br>Find free AI apps for a task and see what each plan actually includes. | [ZIP](<https://archivez.emabdc.uk/products/ai-app-finder/ai-app-finder.zip>) |
| **[AntiFuffa](<https://archivez.emabdc.uk/portable/anti-fuffa/>)**<br>Pressure-test a business idea and identify the cheapest useful experiment. | [ZIP](<https://archivez.emabdc.uk/products/anti-fuffa/anti-fuffa.zip>) |
| **[Author Interview Builder](<https://archivez.emabdc.uk/portable/author-interview-builder/>)**<br>Ask for the missing detail before you fill the page. | [ZIP](<https://archivez.emabdc.uk/products/author-interview-builder/author-interview-builder.zip>) |
| **[BDC AI Team Builder](<https://archivez.emabdc.uk/portable/bdc-ai-team-builder/>)**<br>Create an AI specialist team with defined roles and a shared workflow. | [ZIP](<https://archivez.emabdc.uk/products/bdc-ai-team-builder/bdc-ai-team-builder.zip>) |
| **[BDC Tender Hunters](<https://archivez.emabdc.uk/portable/bdc-tender-hunters/>)**<br>Find tender opportunities, check eligibility and organize deadlines. | [ZIP](<https://archivez.emabdc.uk/products/bdc-tender-hunters/bdc-tender-hunters.zip>) |
| **[Bundle Architect](<https://archivez.emabdc.uk/portable/bundle-architect/>)**<br>Test demand before building a digital toolkit. | [ZIP](<https://archivez.emabdc.uk/products/bundle-architect/bundle-architect.zip>) |
| **[Business DeepScan](<https://archivez.emabdc.uk/portable/business-deepscan/>)**<br>Know which company facts you can actually verify. | [ZIP](<https://archivez.emabdc.uk/products/business-deepscan/business-deepscan.zip>) |
| **[Case Study Builder](<https://archivez.emabdc.uk/portable/case-study-builder/>)**<br>Turn project evidence into a case study without inventing results. | [ZIP](<https://archivez.emabdc.uk/products/case-study-builder/case-study-builder.zip>) |
| **[Client Brief Gap Map](<https://archivez.emabdc.uk/portable/client-brief-gap-map/>)**<br>Find what could derail the brief before you quote it. | [ZIP](<https://archivez.emabdc.uk/products/client-brief-gap-map/client-brief-gap-map.zip>) |
| **[Constraint Collision Review](<https://archivez.emabdc.uk/portable/constraint-collision-review/>)**<br>Catch incompatible requirements before anyone builds. | [ZIP](<https://archivez.emabdc.uk/products/constraint-collision-review/constraint-collision-review.zip>) |
| **[Course Exercise Builder](<https://archivez.emabdc.uk/portable/course-exercise-builder/>)**<br>Turn a learning objective into a task learners can actually do. | [ZIP](<https://archivez.emabdc.uk/products/course-exercise-builder/course-exercise-builder.zip>) |
| **[Custom GPT Blueprint](<https://archivez.emabdc.uk/portable/custom-gpt-blueprint/>)**<br>Draft a Custom GPT configuration with instructions, examples and tests. | [ZIP](<https://archivez.emabdc.uk/products/custom-gpt-blueprint/custom-gpt-blueprint.zip>) |
| **[Dangerous Prompt Chain Guide](<https://archivez.emabdc.uk/portable/dangerous-prompt-chain-guide/>)**<br>Turn a sequence of questions into a reusable guide and activation prompt. | [ZIP](<https://archivez.emabdc.uk/products/dangerous-prompt-chain-guide/dangerous-prompt-chain-guide.zip>) |
| **[Decision Log](<https://archivez.emabdc.uk/portable/decision-log/>)**<br>Separate what was decided from what was merely discussed. | [ZIP](<https://archivez.emabdc.uk/products/decision-log/decision-log.zip>) |
| **[Decision Log Distiller](<https://archivez.emabdc.uk/portable/decision-log-distiller/>)**<br>Find what still stands across conflicting decision records. | [ZIP](<https://archivez.emabdc.uk/products/decision-log-distiller/decision-log-distiller.zip>) |
| **[Deep Dialogue](<https://archivez.emabdc.uk/portable/deep-dialogue/>)**<br>Create copy-ready philosophical questions to ask an AI. | [ZIP](<https://archivez.emabdc.uk/products/deep-dialogue/deep-dialogue.zip>) |
| **[Dialogue Subtext Lab](<https://archivez.emabdc.uk/portable/dialogue-subtext-lab/>)**<br>Give every line something to hide. | [ZIP](<https://archivez.emabdc.uk/products/dialogue-subtext-lab/dialogue-subtext-lab.zip>) |
| **[Digital Download First-Run Auditor](<https://archivez.emabdc.uk/portable/digital-download-first-run-auditor/>)**<br>Catch the dead ends between purchase and first use. | [ZIP](<https://archivez.emabdc.uk/products/digital-download-first-run-auditor/digital-download-first-run-auditor.zip>) |
| **[Ending Payoff Ledger](<https://archivez.emabdc.uk/portable/ending-payoff-ledger/>)**<br>End what you promised. Leave the right things open. | [ZIP](<https://archivez.emabdc.uk/products/ending-payoff-ledger/ending-payoff-ledger.zip>) |
| **[Evidence-Based Reasoning](<https://archivez.emabdc.uk/portable/evidence-based-reasoning/>)**<br>Separate facts, assumptions and estimates in a decision brief. | [ZIP](<https://archivez.emabdc.uk/products/evidence-based-reasoning/evidence-based-reasoning.zip>) |
| **[Facilitation Run-of-Show](<https://archivez.emabdc.uk/portable/facilitation-run-of-show/>)**<br>Know what to cut when the room runs late. | [ZIP](<https://archivez.emabdc.uk/products/facilitation-run-of-show/facilitation-run-of-show.zip>) |
| **[File Glance](<https://archivez.emabdc.uk/portable/file-glance/>)**<br>Describe each readable file in one sentence of no more than 20 words. | [ZIP](<https://archivez.emabdc.uk/products/file-glance/file-glance.zip>) |
| **[First-Click Copy Clinic](<https://archivez.emabdc.uk/portable/first-click-copy-clinic/>)**<br>Make the next click obvious without overpromising. | [ZIP](<https://archivez.emabdc.uk/products/first-click-copy-clinic/first-click-copy-clinic.zip>) |
| **[God Mode](<https://archivez.emabdc.uk/portable/god-mode/>)**<br>Choose how to research, build and review a task before handing it over. | [ZIP](<https://archivez.emabdc.uk/products/god-mode/god-mode.zip>) |
| **[Handoff Brief Builder](<https://archivez.emabdc.uk/portable/handoff-brief-builder/>)**<br>Give the next owner enough context to pick up the work. | [ZIP](<https://archivez.emabdc.uk/products/handoff-brief-builder/handoff-brief-builder.zip>) |
| **[Idea Mixer](<https://archivez.emabdc.uk/portable/idea-mixer/>)**<br>Combine materials you already own into product ideas you can test. | [ZIP](<https://archivez.emabdc.uk/products/idea-mixer/idea-mixer.zip>) |
| **[Infographic Studio](<https://archivez.emabdc.uk/portable/infographic-studio/>)**<br>Turn verified facts into a clear infographic. | [ZIP](<https://archivez.emabdc.uk/products/infographic-studio/infographic-studio.zip>) |
| **[Memory Continuity](<https://archivez.emabdc.uk/portable/memory-continuity/>)**<br>Preserve decisions and resume work with a handoff document you control. | [ZIP](<https://archivez.emabdc.uk/products/memory-continuity/memory-continuity.zip>) |
| **[Misconception Mapper](<https://archivez.emabdc.uk/portable/misconception-mapper/>)**<br>Find the wrong rule behind the right-looking answer. | [ZIP](<https://archivez.emabdc.uk/products/misconception-mapper/misconception-mapper.zip>) |
| **[Objection-to-Exercise](<https://archivez.emabdc.uk/portable/objection-to-exercise/>)**<br>Don’t win the argument. Run the comparison. | [ZIP](<https://archivez.emabdc.uk/products/objection-to-exercise/objection-to-exercise.zip>) |
| **[Office Exception Mapper](<https://archivez.emabdc.uk/portable/office-exception-mapper/>)**<br>Turn recurring exceptions into explicit next moves. | [ZIP](<https://archivez.emabdc.uk/products/office-exception-mapper/office-exception-mapper.zip>) |
| **[Outline-to-Scene Cards](<https://archivez.emabdc.uk/portable/outline-to-scene-cards/>)**<br>Know what changes before you write the scene. | [ZIP](<https://archivez.emabdc.uk/products/outline-to-scene-cards/outline-to-scene-cards.zip>) |
| **[Prompt Optimizer Pro](<https://archivez.emabdc.uk/portable/prompt-optimizer-pro/>)**<br>Rewrite an existing prompt and show what improved without changing its goal. | [ZIP](<https://archivez.emabdc.uk/products/prompt-optimizer-pro/prompt-optimizer-pro.zip>) |
| **[Protocol Router](<https://archivez.emabdc.uk/portable/protocol-router/>)**<br>Pick the few methods and checks a request actually needs. | [ZIP](<https://archivez.emabdc.uk/products/protocol-router/protocol-router.zip>) |
| **[Quality Gate](<https://archivez.emabdc.uk/portable/quality-gate/>)**<br>Review a deliverable against its brief and find what blocks release. | [ZIP](<https://archivez.emabdc.uk/products/quality-gate/quality-gate.zip>) |
| **[Quiz Factory](<https://archivez.emabdc.uk/portable/quiz-factory/>)**<br>Turn a lesson into a practice quiz with answers and explanations. | [ZIP](<https://archivez.emabdc.uk/products/quiz-factory/quiz-factory.zip>) |
| **[Release Change Impact Mapper](<https://archivez.emabdc.uk/portable/release-change-impact-mapper/>)**<br>Know what changes, who notices and what to verify. | [ZIP](<https://archivez.emabdc.uk/products/release-change-impact-mapper/release-change-impact-mapper.zip>) |
| **[Repair &amp; Regression](<https://archivez.emabdc.uk/portable/repair-regression/>)**<br>Fix a functional defect with a before-and-after check and a targeted regression pass. | [ZIP](<https://archivez.emabdc.uk/products/repair-regression/repair-regression.zip>) |
| **[Reverse Outline Mapper](<https://archivez.emabdc.uk/portable/reverse-outline-mapper/>)**<br>See the argument you actually wrote. | [ZIP](<https://archivez.emabdc.uk/products/reverse-outline-mapper/reverse-outline-mapper.zip>) |
| **[Revision Priority Map](<https://archivez.emabdc.uk/portable/revision-priority-map/>)**<br>Fix what changes the draft before polishing sentences. | [ZIP](<https://archivez.emabdc.uk/products/revision-priority-map/revision-priority-map.zip>) |
| **[Scene Continuity Check](<https://archivez.emabdc.uk/portable/scene-continuity-check/>)**<br>Catch impossible timelines, missing props and point-of-view breaks. | [ZIP](<https://archivez.emabdc.uk/products/scene-continuity-check/scene-continuity-check.zip>) |
| **[Scene Promise Audit](<https://archivez.emabdc.uk/portable/scene-promise-audit/>)**<br>Find the promise a scene makes before you rewrite it. | [ZIP](<https://archivez.emabdc.uk/products/scene-promise-audit/scene-promise-audit.zip>) |
| **[SEO Empathizer](<https://archivez.emabdc.uk/portable/seo-empathizer/>)**<br>Map what an audience asks and use it to plan useful search content. | [ZIP](<https://archivez.emabdc.uk/products/seo-empathizer/seo-empathizer.zip>) |
| **[Skill to Web App](<https://archivez.emabdc.uk/portable/skill-to-web-app/>)**<br>Turn a prompt or skill into a schema-backed web app brief and developer handoff. | [ZIP](<https://archivez.emabdc.uk/products/skill-to-web-app/skill-to-web-app.zip>) |
| **[Slide Argument Architect](<https://archivez.emabdc.uk/portable/slide-argument-architect/>)**<br>Give every slide a job in the argument. | [ZIP](<https://archivez.emabdc.uk/products/slide-argument-architect/slide-argument-architect.zip>) |
| **[Source Fidelity](<https://archivez.emabdc.uk/portable/source-fidelity/>)**<br>Check whether the sources really support the claims in a draft. | [ZIP](<https://archivez.emabdc.uk/products/source-fidelity/source-fidelity.zip>) |
| **[Source Quote Ledger](<https://archivez.emabdc.uk/portable/source-quote-ledger/>)**<br>A quote can be exact and still mislead. | [ZIP](<https://archivez.emabdc.uk/products/source-quote-ledger/source-quote-ledger.zip>) |
| **[Spreadsheet Assumptions Check](<https://archivez.emabdc.uk/portable/spreadsheet-assumptions-check/>)**<br>Find the assumptions behind the numbers before reusing a workbook. | [ZIP](<https://archivez.emabdc.uk/products/spreadsheet-assumptions-check/spreadsheet-assumptions-check.zip>) |
| **[Synopsis Spine Builder](<https://archivez.emabdc.uk/portable/synopsis-spine-builder/>)**<br>Write an ending-inclusive synopsis, not a teaser. | [ZIP](<https://archivez.emabdc.uk/products/synopsis-spine-builder/synopsis-spine-builder.zip>) |
| **[Transcript to Chapter](<https://archivez.emabdc.uk/portable/transcript-to-chapter/>)**<br>Turn spoken material into a sourced nonfiction chapter. | [ZIP](<https://archivez.emabdc.uk/products/transcript-to-chapter/transcript-to-chapter.zip>) |
| **[Visual Asset Factory](<https://archivez.emabdc.uk/portable/visual-asset-factory/>)**<br>Turn visual references into UI tokens, asset plans and implementation rules. | [ZIP](<https://archivez.emabdc.uk/products/visual-asset-factory/visual-asset-factory.zip>) |
| **[Voice Constraint Card](<https://archivez.emabdc.uk/portable/voice-constraint-card/>)**<br>Keep your voice. Don’t turn it into a costume. | [ZIP](<https://archivez.emabdc.uk/products/voice-constraint-card/voice-constraint-card.zip>) |
| **[Workshop Lab](<https://archivez.emabdc.uk/portable/workshop-lab/>)**<br>Lead a hands-on AI workshop from one brief. | [ZIP](<https://archivez.emabdc.uk/products/workshop-lab/workshop-lab.zip>) |
| **[Zero Friction](<https://archivez.emabdc.uk/portable/zero-friction/>)**<br>Simplify onboarding and forms without skipping consent or critical checks. | [ZIP](<https://archivez.emabdc.uk/products/zero-friction/zero-friction.zip>) |
| **[Zero Trust Intake](<https://archivez.emabdc.uk/portable/zero-trust-intake/>)**<br>Spot disclosure risks before sharing a document. | [ZIP](<https://archivez.emabdc.uk/products/zero-trust-intake/zero-trust-intake.zip>) |

<!-- PORTABLES:END -->

Made with love, caffeine & questionable decisions in Milan by [Emanuele BDC](https://emanuelebdc.com/).
