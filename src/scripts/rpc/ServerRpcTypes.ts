/**
 * Заглушка для сборки без субмодуля `server/` (CivIdle-Server).
 * Реальный контракт сервера в отдельном репо; клиент дергает методы через JSON-RPC-прокси.
 */
export type ServerImpl = {
   [method: string]: (...args: any[]) => Promise<any>;
};
