import fs from 'fs';
import os from 'os';
import path from 'path';
import { parseJSON } from '../../src/parsers/jsonParser';
import logger from '../../src/util/logger';

jest.mock('../../src/util/logger');

describe('parseJSON', () => {
  let dir: string;

  const createFile = (name: string, content: string): string => {
    const filePath = path.join(dir, name);
    fs.writeFileSync(filePath, content);
    return filePath;
  };

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parser-'));
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    fs.rmSync(dir, { recursive: true });
  });

  it('should parse every JSON data type', async () => {
    // Arrange
    const order = {
      item: 'كيك شوكولا',
      price: 15.5,
      paid: true,
      gift: false,
      note: null,
      tags: ['new', 2],
      customer: { address: { city: 'Beirut' } },
    };
    const file = createFile('order.json', JSON.stringify(order));

    // Act
    const result = await parseJSON(file);

    // Assert
    expect(result).toEqual(order);
  });

  it('should parse a file whose root is an array', async () => {
    const file = createFile('orders.json', '[{ "id": 1 }, { "id": 2 }]');

    expect(await parseJSON(file)).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it('should leave a missing field undefined', async () => {
    const file = createFile('missing.json', '[{ "id": 1, "price": 15 }, { "id": 2 }]');

    const orders = (await parseJSON(file)) as { id: number; price?: number }[];

    expect(orders[1].price).toBeUndefined();
  });

  it('should parse a file that starts with a BOM', async () => {
    expect(await parseJSON(createFile('bom.json', '\uFEFF{ "id": 1 }'))).toEqual({ id: 1 });
  });

  it.each([
    ['a missing bracket', '{ "id": 1'],
    ['a trailing comma', '{ "id": 1, }'],
    ['single quotes', "{ 'id': 1 }"],
    ['text that is not JSON', 'hello'],
  ])('should reject malformed JSON: %s', async (_name, content) => {
    const file = createFile('malformed.json', content);

    await expect(parseJSON(file)).rejects.toThrow(`Failed to parse JSON file ${file}`);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['empty', ''],
    ['only spaces', ' \n '],
  ])('should reject a file that is %s', async (_name, content) => {
    await expect(parseJSON(createFile('empty.json', content))).rejects.toThrow('File is empty');
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('should reject a file that does not exist', async () => {
    await expect(parseJSON(path.join(dir, 'nope.json'))).rejects.toThrow(/^Cannot read file .*ENOENT/);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });
});