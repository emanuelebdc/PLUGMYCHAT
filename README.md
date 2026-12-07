# Plug My Chat

**Ready-to-run AI workflows you can keep.**

[Open Plug My Chat](https://plugmychat.emagumroad.workers.dev/) · [How releases work](docs/UPDATE-WORKFLOW.md) · [Final quality gate](docs/FINAL-QUALITY-GATE.md)

## Why I built it

I’m **Emanuele BDC**. Over time, I built hundreds of workflows, skills and prompt systems. I’d work out how to do a job well, use the method for a while, and then lose track of it in an old chat, a folder or a platform-specific tool I no longer opened. I spent hundreds of hours trying to build internal search tools and organize the archive. I didn’t need another place to make prompts. I needed a way to find the work I’d already done.

That led to a different question: **does every workflow have to become a plugin or a skill for one particular AI?** That can make sense when you need a platform’s native features. But the method itself is worth keeping separately. The sequence, the judgment calls, the examples and the checks are the work. They’re the product of human ingenuity, even when an AI helps carry them out.

Plug My Chat is **my personal backup, shared with the world**. I wanted to take something I’d worked hard to figure out and save it in a form I could search, download and use again. The repository started on **4 December 2026**. The hundreds of hours came before it, in the workflows I built and the attempts to make them findable. I don’t have a separate time log for building the website.

Ten years from now, I’d like to find the workflow that turned a raw transcript into an article with a very particular journalistic angle. Not just find a chat where it worked once, but recover the actual method and try it with whatever AI I’m using then. I can’t promise today’s tools will run unchanged. I can keep the instructions, examples and decisions in files I can still read, adapt or pass on.

## What a Portable is

A **Portable** is a reusable AI workflow packaged as files you can keep. It can start life as a prompt, a skill, a plugin or a process I use in my own work. The portable version separates the parts that make the method work from the interface where I first used it.

- **The workflow:** what the AI should do, in what order, and what a good result looks like.
- **The start instructions:** what to paste or attach, what input to supply, and how to get a first result.
- **The supporting material:** templates, examples or checks when the workflow needs them. Each product page lists what its ZIP contains.

It’s **not** a native plugin installer and it doesn’t claim universal compatibility. Some workflows need browsing, file access or another capability; others work with pasted text alone. A Portable can be used in a compatible AI chat or adapted into a project, skill, plugin or agent. The value is not a promise that every platform behaves the same. It’s having the method in a form you can take with you.

## Use the archive

1. **Find a workflow.** Search by what you want to get done, or browse by name, category or audience.
2. **Try it in a compatible AI chat.** Open a Portable, choose **Copy**, paste the workflow into a new chat, then tell the AI what you want to do. Check the product page for requirements before using a workflow that needs tools.
3. **Keep a copy.** Download the ZIP and open its starting instructions (typically `START.md`). Once you have the files, you don’t need this website to read them. Running the workflow may still require an AI and whatever capabilities the package lists. The star saves a shortcut in this browser; it’s not a backup.

The catalog has three views. **Mini** is for scanning and quick actions. **Expanded** shows one Portable per row with its actions already there. **Full Sheet** gives each Portable a linkable page and lets you swipe through the current list. For an example, try [AntiFuffa](https://plugmychat.emagumroad.workers.dev/portable/anti-fuffa/).

## Screenshots

Real mobile screenshots from the public site, showing the Catalog, Expanded view, a Full Sheet and About.

<p><img src="docs/screenshots/catalog.jpg" alt="Catalog with search and compact cover cards" width="240"> <img src="docs/screenshots/expanded.jpg" alt="Expanded catalog with one workflow and its actions per row" width="240"></p>
<p><img src="docs/screenshots/full-sheet.jpg" alt="AntiFuffa full sheet with its illustrated cover and download actions" width="240"> <img src="docs/screenshots/about.jpg" alt="About Plug My Chat with project information, app installation and FAQs" width="240"></p>

## How it grows

I use **ChatGPT** to help turn source material I’m allowed to share into reusable packages and maintain the catalog. A daily workflow looks for new releases. I’d rather ship fewer useful Portables than publish duplicates or fill a quota.

Each release needs a clear purpose, a checked package, an honest compatibility note and a cover. Only approved materials go in the public archive. GitHub keeps the source and release history; Cloudflare builds and serves the catalog from it. The daily publishing process is described in the [release workflow](docs/UPDATE-WORKFLOW.md).

## Site statistics

The public site uses [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/about/) for page views, visits and browser performance. The app does not send search text, saved items or copied workflow contents to Analytics, and it does not track Copy or ZIP clicks as events.

## For maintainers

- Each release lives in `products/<slug>/` with its metadata, cover and approved downloads. See [PUBLISHING.md](PUBLISHING.md) for the contract.
- To build locally: run `node scripts/build-catalog.mjs`, then `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000`.
- Cloudflare Workers Builds runs `node scripts/build-catalog.mjs` and deploys `dist/` with `npx wrangler deploy`. Commits to `main` trigger deployment.
- The app code is [MIT-licensed](LICENSE); that does not make every Portable open source or give permission to use a package commercially. Check each release’s license. This interface draws on the MIT-licensed FIXYOUREYES design system.

**Emanuele BDC**
