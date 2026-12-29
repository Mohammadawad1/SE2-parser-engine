import fs from 'fs';
import os from 'os';
import path from 'path';
import logger from '../../src/util/logger';
import { parseCSV } from '../../src/parsers/csvParser';

jest.mock('../../src/util/logger');

describe('parseCSV', () => {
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

  it('should parse rows, header included', async () => {
    // Arrange
    const file = createFile('orders.csv', 'id,item,price\n1,Sponge,15\n2,Coffee,8\n');

    // Act
    const rows = await parseCSV(file);

    // Assert
    expect(rows).toEqual([
      ['id', 'item', 'price'],
      ['1', 'Sponge', '15'],
      ['2', 'Coffee', '8'],
    ]);
  });

  it('should keep commas, quotes and line breaks that are inside quotes', async () => {
    const file = createFile('quotes.csv', 'id,message\n1,"Hello, world"\n2,"Say ""hi"""\n3,"two\nlines"\n');

    const rows = await parseCSV(file);

    expect(rows.slice(1)).toEqual([
      ['1', 'Hello, world'],
      ['2', 'Say "hi"'],
      ['3', 'two\nlines'],
    ]);
  });

  it('should trim spaces, skip empty lines and accept Windows line endings', async () => {
    const file = createFile('spaces.csv', 'id, item\r\n\r\n1 , Sponge \r\n');

    expect(await parseCSV(file)).toEqual([['id', 'item'], ['1', 'Sponge']]);
  });

  it('should keep an empty field as an empty string', async () => {
    const file = createFile('empty-field.csv', 'id,item,price\n1,,15\n');

    expect(await parseCSV(file)).toEqual([['id', 'item', 'price'], ['1', '', '15']]);
  });

  it('should not cut rows in a file bigger than one read chunk', async () => {
    const lines = Array.from({ length: 10000 }, (_, i) => `${i},Red Velvet,${i * 2}`);
    const file = createFile('big.csv', lines.join('\n'));

    const rows = await parseCSV(file);

    expect(rows).toHaveLength(10000);
    expect(rows.every((row) => row.length === 3)).toBe(true);
  });

  it('should parse a file that starts with a BOM', async () => {
    expect(await parseCSV(createFile('bom.csv', '\uFEFFid,item\n1,Sponge\n'))).toEqual([
      ['id', 'item'],
      ['1', 'Sponge'],
    ]);
  });

  it('should reject an empty file', async () => {
    await expect(parseCSV(createFile('empty.csv', ''))).rejects.toThrow('File is empty');
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('should reject a row with missing columns and log the error', async () => {
    const file = createFile('missing.csv', 'id,item,price\n1,Sponge\n');

    await expect(parseCSV(file)).rejects.toThrow(/Failed to parse CSV file .*line 2/);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('should reject an unclosed quote', async () => {
    const file = createFile('unclosed.csv', 'id,item\n1,"Sponge\n');

    await expect(parseCSV(file)).rejects.toThrow('Failed to parse CSV file');
  });

  it('should reject a file that does not exist', async () => {
    await expect(parseCSV(path.join(dir, 'nope.csv'))).rejects.toThrow(/^Cannot read file .*ENOENT/);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });
});