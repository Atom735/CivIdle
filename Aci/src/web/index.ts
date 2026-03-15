/**
 * Скрипт для выполнения в браузере (в контексте страницы).
 * Добавляет текст "Hello World" в body.
 * Можно подключить как <script src="..."> в body или выполнить через отладчик.
 */
const el = document.createElement("p");
el.textContent = "Hello World";
document.body.appendChild(el);
