# Versioning and update distribution

## Install locations
- **Plugin for ChatGPT**: distribute a plugin approved and accessible on the customer platform, containing skill(s). A private creator plugin is not automatically on sale or accessible to outside buyers.
- **Portable standalone skill**: ZIP containing one skill folder with SKILL.md and supporting assets, installable only on clients supporting skill upload. Some clients require manual copying.
- **Fallback**: custom project instructions with references, which are not native installation.

## Updating an already sold product
- Keep a stable product ID (`bdc-press-office-team`) and proper `VERSION.json` SemVer.
- Maintain `CHANGELOG.md` and backwards-compatible commands; document breaking changes and migrations.
- For hosted plugin installs, update the same plugin/release line and verify how the customer's platform handles refresh or permissions. **Do not guarantee automatic updates** without testing.
- For downloaded ZIP skills, the buyer downloads and installs/replaces a new archive. A ZIP cannot update itself just because a version exists online.
- If buyers opted in for transactional update emails, use the shop's permitted buyer notification features; separate promotional marketing consent and include unsubscribe for promotional mailing where applicable. Do not export or embed customer emails in the skill.
- Provide a public/readable latest version check endpoint or shop release page, and link it in UPDATES.md; do not claim such a URL exists until live.
- Customer settings should live outside the replaceable package where the host supports persistence; explicitly document migration otherwise.

## Commercial safeguards
Specify supported ChatGPT plans, platform upload flow and any usage costs only after validation. Make terms, refund/update duration, account prerequisites, privacy and support contact clear in the listing. Private GitHub source is not a customer distribution channel unless buyer access is provisioned.
