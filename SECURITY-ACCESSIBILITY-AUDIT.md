# Security, accessibility and code-quality audit

Repository: `kamasanirevanth/Gangudupalli`
Audit branch: `audit/security-accessibility-hardening`

## Fixes applied in this branch

- Removed duplicate Tailwind imports and consolidated CSS entry points. Added visible keyboard focus styling, forced-colors focus support, and reduced-motion handling.
- Made expenditure chart segments keyboard operable with Enter and Space, focus feedback, and accessible names.
- Hardened browser preference persistence so blocked/unavailable localStorage does not crash the app. Toast timers are now replaced and cleaned up.
- Hardened fund dashboard cache parsing and numeric conversion against malformed session storage and invalid amounts.
- Protected CSV exports against spreadsheet formula injection, escaped CSV fields, and delayed object-URL revocation.
- Added baseline Firebase Hosting response headers: MIME sniffing protection, clickjacking protection, referrer policy, restricted browser permissions, and HSTS.
- Added a project .gitignore to prevent future commits of dependencies, generated output, local secrets, and OS/editor files.

## Confirmed findings still requiring follow-up

1. **Dependency supply-chain / patch posture:** package.json uses semver ranges. Review `npm audit` output and update dependencies in a separately tested change; do not assume the lockfile alone establishes absence of advisories.
2. **Large repository hygiene debt:** the current Git history contains a committed `Gangudupalli/node_modules` tree and generated build output. The new ignore file prevents future additions but does not remove already tracked content. Remove tracked generated artifacts in a dedicated cleanup commit after confirming no deployment or offline workflow depends on them.
3. **Content Security Policy:** no CSP is added here because the app currently loads Google Fonts and calls an external Google Apps Script endpoint. A restrictive CSP must first enumerate and test all required origins; a guessed policy could break staff loading.
4. **Third-party staff endpoint:** the public Apps Script URL is embedded in frontend source and should be treated as public. Validate server-side access controls, data minimization, CORS behavior, and whether personal contact details are intended for public publication. Never place credentials in this URL or frontend code.
5. **Modal behavior:** the staff and fund overlays need a full dialog accessibility pass (focus trap, initial focus, Escape close, focus restoration, and screen-reader announcement) and keyboard/browser testing.
6. **Historical content accuracy:** the standalone Sarpanch honour page currently contains hard-coded term dates, reservation categories, milestones and a separate Panchayat identity (Peddapadu). Verify these against authoritative Gangudupalli records before publishing or linking this page.
7. **Automated accessibility testing:** add axe-core/Playwright coverage and test keyboard-only navigation, 200% zoom, Telugu font rendering, contrast, and reduced-motion behavior on real browsers.

## Verification status

The repository's pull-request workflow runs `npm ci && npm run build` for same-repository pull requests. This audit was performed against repository source through GitHub; no local browser, screen-reader, Lighthouse, or dependency-audit execution is claimed. Review the PR checks before merging.
