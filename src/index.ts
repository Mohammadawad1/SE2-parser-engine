import path from 'path';
import { parseFile } from './parsers';
import logger from './util/logger';

const files = ['cake orders.csv', 'book orders.json', 'toy orders.xml'];

async function main() {
  for (const file of files) {
    try {
      const data = await parseFile(path.join(__dirname, 'data', file));
      logger.info('%s: %s', file, JSON.stringify(data).slice(0, 150));
    } catch {
      logger.warn('Skipped %s', file);
    }
  }
}

main();