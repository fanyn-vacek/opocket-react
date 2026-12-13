# O:Pocket (web)

Frontendová SPA pro správu závodů v orientačním běhu. Přepis dřívější aplikace (Spring Boot + Thymeleaf + SQLite) do Reactu; backend není potřeba, data se ukládají do IndexedDB v prohlížeči.

## Spuštění

Potřebuješ Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

Demo účty (heslo `heslo123`): `fanyn` (admin), `petr`, `eva`. Při prvním spuštění se do IndexedDB nahrají ukázková data (data závodů jsou relativní k dnešku). Reset dat: DevTools → Application → IndexedDB → smazat databázi `opocket`.

## Skripty

| Příkaz | Co dělá |
|---|---|
| `npm run dev` | vývojový server |
| `npm run build` | kontrola typů + produkční build |
| `npm run preview` | náhled produkčního buildu (vhodné pro Lighthouse) |
| `npm test` | unit testy (Vitest) |
| `npm run e2e` | e2e testy (Playwright; poprvé `npx playwright install chromium`) |

## Struktura

```
src/
  views/        6 obrazovek (Login, Feed, EventDetail, Profile, MyEvents, EventForm)
  components/   Layout, ProtectedRoute, FormField, EventCard, ResultsTable, ManageResults
  store/        Zustand store (stav aplikace + akce nad databází)
  db/           Dexie (IndexedDB) schéma a seed data
  lib/          čistá logika: výpočet pořadí, Zod schémata, hashování hesel
  types.ts      doménové typy
e2e/            Playwright testy
```

## Klíčová rozhodnutí

- **Stav:** Zustand drží data v paměti, akce zapisují do IndexedDB (Dexie) a znovu načtou stav. Přihlášený uživatel se pamatuje v `localStorage`.
- **Validace:** všechny formuláře prochází Zod schématy (`src/lib/schemas.ts`); store navíc kontroluje oprávnění (jen organizátor mění závod, kategorie a výsledky).
- **Zabezpečení:** hesla jsou hashovaná (PBKDF2-SHA256 + sůl, Web Crypto), `ProtectedRoute` hlídá stránky pro přihlášené, React escapuje výstup. Autentizace čistě na klientu je jen simulace – bez serveru nejde zabezpečit doopravdy.
- **Výkon:** views se načítají líně (`React.lazy`), build je rozdělený na chunky.
