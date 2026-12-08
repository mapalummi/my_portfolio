# CLAUDE.md — Portfolio Website

## Projektübersicht

Persönliche Portfolio-Website eines freiberuflichen Frontend-Entwicklers aus Düsseldorf.
Die Seite dient als Visitenkarte, Projektübersicht und beinhaltet einen KI-gestützten Chatbot
als Live-Demo meiner technischen Fähigkeiten.

## Tech Stack

- **Framework:** Angular 17+ (Standalone Components, Signals, neuer Control Flow)
- **Sprache:** TypeScript (strict mode bevorzugt)
- **Backend/Proxy:** PHP (läuft auf All-Inkl Shared Hosting)
- **Styling:** CSS/SCSS (kein Tailwind); Angular Material/CDK für einzelne UI-Komponenten installiert
- **Build:** Angular CLI mit esbuild (Standard seit Angular 17)
- **Package Manager:** npm
- **IDE:** VS Code

## Hosting & Deployment

- **Hoster:** All-Inkl (Shared Hosting, PHP-fähig)
- **Deployment:** automatisch per Skript (s. unten): `ng build` → Mirror von `dist/my_portfolio/browser/` ins Webroot, danach Upload von `config.php`
- **Hinweis:** Kein Node.js auf dem Server — Angular läuft als Client-Side SPA, PHP-Dateien werden serverseitig ausgeführt
- **Deploy-Skript:** `npm run deploy:dry` (nur Vorschau), `npm run deploy` (Backup, Build, Upload), `npm run deploy:rollback`
- **Zugang:** Gleiches Muster wie in `~/Documents/Programmieren/Webseiten/CLAUDE.md` → „Deployment“: eigener, auf den Website-Ordner beschränkter FTP-User, `FTP_REMOTE_DIR=/` nur mit `FTP_USER_RESTRICTED_TO_SITE=true`, Passwort nur im Schlüsselbund (`ftp-deploy:<FTP_HOST>`), nie in `.env.deploy`

## Features & Integrationen

### KI-Chatbot
- **Stand 07.12.2026:** n8n-Backend eingestellt, `chat-proxy.php` und `chat-limit-proxy.php` entfernt. Die Komponente ist deaktiviert (in `main-page` auskommentiert), der Code bleibt für eine spätere Wiederaufnahme. Vor dem Reaktivieren: neues Backend bzw. neuen Proxy anlegen; `webhookUrl` zeigt noch auf das entfernte `chat-limit-proxy.php`.
- Bisheriger Aufbau: Backend-Workflow über eine selbstgehostete **n8n**-Instanz (auf Avoro VPS via Coolify)
- Nutzt **OpenAI Embeddings** + **Supabase Vector Store** für kontextbasierte Antworten
- Der Chatbot wird über ein persönliches Datenblatt (Markdown) gespeist
- n8n-Webhook empfängt Anfragen vom Angular-Frontend
- **`marked`** rendert Chatbot-Antworten als Markdown; **`dompurify`** sanitiert den HTML-Output (XSS-Schutz)

### Mehrsprachigkeit (DE/EN)
- Implementiert mit **`@ngx-translate`** (`@ngx-translate/core` + `@ngx-translate/http-loader`)
- Sprachdateien: `src/assets/i18n/de.json` und `src/assets/i18n/en.json`
- `AppComponent` registriert beide Sprachen; Standard ist `'de'` (Hauptzielgruppe: deutsche Kunden)
- Beim Bearbeiten von UI-Texten immer beide JSON-Dateien pflegen

### WhatsApp Business Button
- Direkter Kontakt-Button für potenzielle Kunden
- Öffnet WhatsApp Business Chat mit vordefinierter Nachricht

### PHP-Backend-Dateien
Die PHP-Dateien liegen unter `src/app/`. `angular.json` kopiert alle `src/app/*.php` außer `config*.php`
beim Build ins Root von `dist/`, das Deploy-Skript lädt sie mit hoch. Nichts davon wird manuell hochgeladen:
- **`sendMail.php`** — Kontaktformular: Input-Validierung, Header-Injection-Schutz, Origin-Whitelist, Honeypot, Rate-Limit.
- **`api-helpers.php`** — Gemeinsame Helfer: CORS-Guard, JSON-Antworten, Rate-Limiter (gehashte IPs in `rate-limit-data/`).
- **`config.php`** — Secrets, gitignored, Vorlage `config.example.php`. Nicht im Build; das Deploy-Skript lädt sie separat hoch.
- Auf dem Server bleiben bei jedem Deploy unangetastet: `.htaccess`, `config.php`, `rate-limit-data/`.

**Wichtig:** Diese Dateien sind sicherheitskritisch. Bei Änderungen auf Input-Validierung,
Rate-Limiting und das Verstecken von Endpunkten/Credentials achten.

## Code-Konventionen

### Allgemein
- **Clean Code first:** Lesbarkeit und Wartbarkeit haben Vorrang vor Cleverness
- **Sprache im Code:** Englisch (Variablen, Funktionen, Kommentare)
- **Sprache in UI-Texten:** DE/EN via ngx-translate (beide JSON-Dateien immer synchron halten)
- **Kommentare:** Nur wo das "Warum" nicht offensichtlich ist, nicht das "Was"

### Angular-spezifisch
- **Standalone Components** verwenden (keine NgModules)
- **Signals** für State Management bevorzugen (statt RxJS wo möglich)
- Neuen **Control Flow** nutzen (`@if`, `@for`, `@switch` statt `*ngIf`, `*ngFor`)
- Services mit `providedIn: 'root'` registrieren
- Lazy Loading für Routen verwenden
- Interfaces/Types in eigenen `.model.ts`-Dateien definieren

### Dateistruktur
```
my_portfolio/
├── src/
│   ├── app/
│   │   ├── chatbot/                    # Chatbot-Komponente (n8n-Integration)
│   │   ├── contact-success-dialog/
│   │   ├── footer/
│   │   ├── header/
│   │   ├── imprint/
│   │   ├── main-page/                  # One-Pager-Hauptseite
│   │   │   ├── hero-section/
│   │   │   │   └── socialbar/
│   │   │   ├── about-me-section/
│   │   │   ├── my-craft-section/
│   │   │   ├── my-stack-section/
│   │   │   ├── testimonials-section/
│   │   │   └── contact-section/
│   │   ├── mobile-header/
│   │   ├── mobile-navbar/
│   │   ├── pages/
│   │   │   └── project-page/           # Eine lazy-loaded Komponente für alle Projektseiten
│   │   │       └── projects.data.ts    # Projektdaten → erzeugen Routen + "Nächstes Projekt"
│   │   ├── privacy-policy/
│   │   ├── services/                   # Angular Services
│   │   │   └── language.service.ts
│   │   ├── shared/                     # Wiederverwendbare Components
│   │   │   └── components/contactform/
│   │   ├── sendMail.php                # → per Build nach dist/, Deploy lädt hoch
│   │   ├── api-helpers.php             # → per Build nach dist/, Deploy lädt hoch
│   │   ├── config.php                  # gitignored, Deploy lädt separat hoch
│   │   ├── config.example.php          # Vorlage für config.php
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── assets/
│   │   ├── i18n/                       # Übersetzungsdateien (ngx-translate)
│   │   │   ├── de.json
│   │   │   └── en.json
│   │   ├── fonts/
│   │   └── icons/
│   ├── styles/_mixins.scss             # Nur Mixins – in Komponenten diese importieren, nie styles.scss
│   └── styles.scss                     # Globale Styles
├── angular.json
├── package.json
└── CLAUDE.md
```

### Naming Conventions
- Components: `kebab-case` (Angular CLI Standard)
- Services: `*.service.ts`
- Models/Interfaces: `*.model.ts` — PascalCase für Interface-Namen
- Konstanten: `UPPER_SNAKE_CASE`

## Wichtige Hinweise für Claude

1. **TypeScript erklären:** Ich lerne TypeScript aktiv — bei komplexeren Type-Konstrukten
   (Generics, Utility Types, Mapped Types) bitte das "Warum" kurz erklären.
2. **Angular 17+ Syntax:** Immer die neue Syntax verwenden, nicht die alte (z.B. `@if` statt `*ngIf`).
3. **Keine Over-Engineering:** Das ist ein Portfolio, kein Enterprise-Projekt. Pragmatische Lösungen bevorzugen.
4. **All-Inkl Limitierung:** Kein Node.js auf dem Server — alles was gebaut wird, muss als statischer Build deploybar sein.
5. **Chatbot pausiert:** Komponente deaktiviert, Backend entfernt (s. „KI-Chatbot“). Code nicht löschen, ich will ihn eventuell wieder einbinden. Beim Reaktivieren den Proxy neu aufsetzen, nicht die alten Dateien aus der Git-Historie unverändert zurückholen.
6. **PHP-Dateien mit Vorsicht behandeln:** Die PHP-Proxies sind sicherheitskritische Schnittstellen. Bei Änderungen immer auf Input-Sanitization, Error-Handling und das Verstecken von Endpunkten achten. Keine Credentials hardcoden.
