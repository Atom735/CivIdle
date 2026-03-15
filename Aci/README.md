# Aci — браузерный скрипт + Node.js SEA

Два скрипта:

1. **Браузерный** — добавляет «Hello World» в `document.body`. Подключается в HTML или выполняется в странице через отладчик (CDP).
2. **Node** — подключается к Chrome по CDP и выполняет браузерный скрипт в открытой вкладке. Собирается в один **aci.exe** (SEA).

## Требования

- Node.js **20** или новее.
- Для сборки в exe: Node 25.5+ → `pnpm run sea`; Node 20–25.4 → `pnpm run sea:legacy`.

## Установка

```bash
cd Aci
pnpm install
```

## Сборка

```bash
pnpm run build           # оба: Node (dist/) и браузер (dist-browser/)
pnpm run build:node      # только Node
pnpm run build:browser   # только браузерный скрипт
```

## 1. Браузерный скрипт в HTML

Соберите браузерный скрипт и откройте страницу, где он подключён в `<body>`:

```bash
pnpm run build:browser
```

Затем откройте `public/index.html` (лучше через локальный сервер, чтобы не было ограничений по file://):

```bash
npx serve public
# или: npx serve . — и откройте http://localhost:3000/public/index.html
```

В теле страницы появится «Hello World».

## 2. Выполнение через отладчик (Node + CDP)

Node-скрипт подключается к Chrome по протоколу отладки и выполняет браузерный скрипт в текущей вкладке.

1. Запустите Chrome с включённой отладкой:
   ```bash
   chrome --remote-debugging-port=9229
   ```
   (или укажите путь к Chrome/Chromium и при необходимости другой порт.)

2. Откройте любую страницу в этом окне.

3. Запустите скрипт (из корня Aci):
   ```bash
   pnpm run build
   pnpm start
   ```
   Или с указанием порта: `node dist/index.js 9229`

Скрипт выполнится в странице, в body добавится «Hello World».

## Сборка в один .exe (SEA)

```bash
pnpm run build:node
pnpm run sea:legacy
```

В корне появится **aci.exe**. Для работы exe нужен собранный браузерный скрипт рядом (папка `dist-browser/` с `body-hello.js`) или передача пути к нему — при необходимости доработайте логику в `src/index.ts` (например, встроить скрипт при сборке).

## Структура

- `src/index.ts` — точка входа Node: подключение по CDP и выполнение браузерного скрипта в странице.
- `src/browser/body-hello.ts` — код для браузера: добавляет «Hello World» в body.
- `tsconfig.node.json` — сборка Node (dist/).
- `tsconfig.browser.json` — сборка браузерного скрипта (dist-browser/).
- `public/index.html` — пример страницы с подключением body-hello.js.
