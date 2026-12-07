import { readFileSync } from 'node:fs';

type THar = {
  log: { entries: { response: { content: { text: string } } }[] };
};

/* Берём тело ответа из HAR-файла, чтобы данные для проверок в тестах и данные,
   которые получает приложение, были одним и тем же источником. */
export const readHarResponseBody = <T>(harPath: string): T => {
  const har = JSON.parse(readFileSync(harPath, 'utf-8')) as THar;

  return JSON.parse(har.log.entries[0].response.content.text) as T;
};
