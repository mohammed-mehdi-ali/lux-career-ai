# Lux Career AI

Local-first career dashboard for Luxembourg. The web build contains a blank profile. Use Settings > Export backup in the original dashboard and Settings > Restore backup in this one to migrate. Do not commit the backup, which contains personal details.

## Run

Use Node.js 22 or later. Run `npm ci`, `npm test`, `npm run build`, then `npm run preview`. Open http://127.0.0.1:4187/. The static website lives in `docs/`. To deploy, publish `main` and select **Settings > Pages > Deploy from a branch > main > /docs**.

## Scope

- Data is browser-local, not a cloud account. Keep private backups, especially before changing browser, device or URL. Other apps served from the same origin share access to browser storage.
- Job Search reads three public SmartRecruiters feeds. Direct posting imports support selected SmartRecruiters, Greenhouse and Lever links. Use pasted text for other sites or blocked requests.
- Resume imports use selectable text from PDF (first 20 pages), DOCX or TXT. Check the parsed fields. Image scans require separate OCR.
- Keyword scoring weights required, mentioned and preferred terms 3:2:1, with explicit language level checks. This is a local estimate, not an employer ATS result. Pay figures come from manually entered listings, not market predictions.
- Calendar exports use the local time zone. The calendar application handles reminder delivery after import.
- AI is optional. Start Ollama locally with an installed writing model. The AI controls send the current document, profile and posting to 127.0.0.1:11434 on request. The local preview is recommended: a remote Pages origin may be blocked by browser or Ollama policy. Review generated content. No automatic application submission, LinkedIn sign-in or cloud sync.
- Use only the website in `docs/` for public hosting. `standalone.mjs` can package a private copy from the original dashboard outside this repository.
