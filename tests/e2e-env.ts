/* Порт и адрес API для e2e-тестов. Отдельный порт нужен, чтобы тесты не зависели
   от запущенного вручную `npm start` (порт 4000) и его файла .env.
   Адрес API совпадает с origin dev-сервера: так все запросы приложения остаются
   «своими» и перехватываются Playwright. Этот же адрес записан в ingredients.har. */
export const E2E_PORT = 4001;
export const E2E_ORIGIN = `http://localhost:${E2E_PORT}`;
export const E2E_API_URL = `${E2E_ORIGIN}/api`;
