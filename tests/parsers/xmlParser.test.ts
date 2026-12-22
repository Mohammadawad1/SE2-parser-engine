import fs from 'fs';
import os from 'os';
import path from 'path';
import { parseXML } from '../../src/parsers/xmlParser';

jest.mock('../../src/util/logger');

const file = path.join(os.tmpdir(), 'test-orders.xml');

describe('parseXML', () => {
  afterAll(() => {
    fs.rmSync(file, { force: true });
  });

  it('should parse nested elements', async () => {
    fs.writeFileSync(file, '<order><customer><city>Beirut</city></customer></order>');

    expect(await parseXML(file)).toEqual({ order: { customer: { city: 'Beirut' } } });
  });

  it('should turn repeated tags into an array', async () => {
    fs.writeFileSync(file, '<data><row>1</row><row>2</row></data>');

    expect(await parseXML(file)).toEqual({ data: { row: ['1', '2'] } });
  });

  it('should keep attributes', async () => {
    fs.writeFileSync(file, '<order id="7"><price>15</price></order>');

    expect(await parseXML(file)).toEqual({ order: { '@_id': '7', price: '15' } });
  });

  it('should leave a missing field undefined', async () => {
    fs.writeFileSync(file, '<order><id>1</id></order>');

    const result = (await parseXML(file)) as { order: { price?: string } };

    expect(result.order.price).toBeUndefined();
  });

  it('should reject malformed XML', async () => {
    fs.writeFileSync(file, '<order><id>1</order>');

    await expect(parseXML(file)).rejects.toThrow('Failed to parse XML file');
  });

  it('should reject an empty file', async () => {
    fs.writeFileSync(file, '');

    await expect(parseXML(file)).rejects.toThrow('File is empty');
  });

  it('should reject a file that does not exist', async () => {
    await expect(parseXML('nope.xml')).rejects.toThrow('ENOENT');
  });
});