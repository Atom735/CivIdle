/**
 * Точка входа Node: подключается к Chrome по CDP и выполняет в странице
 * скрипт body-hello (добавляет "Hello World" в body).
 *
 * Запуск Chrome с отладкой: chrome --remote-debugging-port=9229
 * Затем: node dist-injector/index.js [port]  или  ./aci.exe
 */

import fs from "fs";
import path from "path";
import readline from "readline";
import CDP from "chrome-remote-interface";

const DEFAULT_PORT = 9229;
let injectedScript = "";

function waitForKeypress(): Promise<void> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    process.stdout.write("\nНажмите Enter для выхода... ");
    rl.once("line", () => {
      rl.close();
      resolve();
    });
  });
}

async function main(): Promise<void> {
  const port = parseInt(process.argv[2] || String(DEFAULT_PORT), 10);
  if (injectedScript === "") {
    const scriptPath = path.join(__dirname, "..", "dist-web", "index.js");
    if (!fs.existsSync(scriptPath)) {
      console.error(
        "Сначала соберите браузерный скрипт: pnpm run build:browser\nОжидаемый файл:",
        scriptPath
      );
      throw new Error("SCRIPT_NOT_FOUND");
    }
    injectedScript = fs.readFileSync(scriptPath, "utf8");
  }
  console.log("Загружен браузерный скрипт:", injectedScript.length, "байт");


  const targets = await CDP.List({ port });
  if (targets.length === 0) {
    console.error("Не найдена вкладка для инжекта. Откройте вкладку с игрой в браузере.");
    throw new Error("TARGET_NOT_FOUND");
  } else if (targets.length > 1) {
    console.error("Найдено несколько вкладок для инжекта. Откройте только одну вкладку с игрой в браузере.");
    throw new Error("MULTIPLE_TARGETS_FOUND");
  }
  const target = targets[0];
  console.log("Выбрана цель:", target.title, "|", target.url);

  let client: CDP.Client | null = null;
  try {
    client = await CDP({ target: target.webSocketDebuggerUrl });
    let result = await client.Runtime.evaluate({
      expression: injectedScript
    });
    console.log("Результат выполнения скрипта:", result);

    client.on("disconnect", () => {
      console.log("Соединение с вкладкой разорвано.");
    });
    client.on("error", (err) => {
      console.error("Ошибка соединения с вкладкой:", err);
    });
    client.on("message", (message) => {
      console.log("Сообщение от вкладки:", message);
    });
    client.on("request", (request) => {
      console.log("Запрос от вкладки:", request);
    });
    client.on("response", (response) => {
      console.log("Ответ от вкладки:", response);
    });
    client.on("event", (event) => {
      console.log("Событие от вкладки:", event);
    });
    console.log("Скрипт выполнен в странице.");
  } catch (err) {
    console.error("Ошибка выполнения скрипта:", err);
    throw err;
  } finally {
    await client?.close();
  }
}

(async () => {
  let code = 0;
  try {
    await main();
  } catch {
    code = 1;
  } finally {
    await waitForKeypress();
    process.exit(code);
  }
})();
