import path from 'path';
import { parseFile } from './parsers';
import logger from './util/logger';

const files = ['cake-orders.csv', 'book-orders.json', 'toy-orders.xml'];

async function main() {
  for (const file of files) {
    try {
      const data = await parseFile(path.join(__dirname, 'data', file));
      logger.info('%s: %s', file, JSON.stringify(data).slice(0, 150));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      logger.warn('Skipped %s: %s', file, reason);
    }
  }
}

main().catch((error) => {
  const reason = error instanceof Error ? error.message : String(error);
  logger.error('Unexpected error: %s', reason);
  process.exitCode = 1;
});