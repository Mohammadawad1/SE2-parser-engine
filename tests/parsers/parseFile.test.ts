import path from 'path';
import { parseFile } from '../../src/parsers';

jest.mock('../../src/util/logger');

const dataDir = path.join(__dirname, '../../src/data');

describe('parseFile', () => {
  it('should parse the CSV file', async () => {
    const rows = (await parseFile(path.join(dataDir, 'cake orders.csv'))) as string[][];

    expect(rows).toHaveLength(264); // header + 263 orders
  });

  it('should parse the JSON file', async () => {
    const orders = (await parseFile(path.join(dataDir, 'book orders.json'))) as unknown[];

    expect(orders).toHaveLength(350);
  });

  it('should parse the XML file', async () => {
    const result = (await parseFile(path.join(dataDir, 'toy orders.xml'))) as {
      data: { row: unknown[] };
    };

    expect(result.data.row).toHaveLength(250);
  });

  it('should reject an unsupported file type', async () => {
    await expect(parseFile('orders.txt')).rejects.toThrow('Unsupported file type: .txt');
  });
});