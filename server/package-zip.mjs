import { createReadStream } from 'node:fs';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { crc32, createDeflateRaw } from 'node:zlib';

// ZIP32, with generated ASCII filenames only. The caller bounds the number
// and size of entries. A data descriptor (flag 3) lets us send the header
// before knowing the CRC and compressed size. Only the directory is retained.
export async function* packageZip(files, signal) {
  const directory = [];
  let offset = 0;
  for (const [name, source] of files) {
    signal.throwIfAborted();
    const local = Buffer.alloc(30 + name.length);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4); // ZIP 2.0
    local.writeUInt16LE(8, 6);  // descriptor follows the data
    local.writeUInt16LE(8, 8);  // deflate
    local.writeUInt16LE(33, 12); // 1980-01-01
    local.writeUInt16LE(name.length, 26);
    local.write(name, 30, 'ascii');
    yield local;

    let checksum = 0, size = 0, packed = 0;
    const metadata = Buffer.isBuffer(source);
    const input = metadata ? Readable.from([source]) : createReadStream(source);
    const measure = new Transform({
      transform(chunk, encoding, done) {
        checksum = crc32(chunk, checksum);
        size += chunk.length;
        done(null, chunk);
      },
    });
    // WebP is already compressed. Spend compression time only on text.
    const output = createDeflateRaw({level:metadata ? 1 : 0});
    const writing = pipeline(input, measure, output, {signal}).catch(error => error);
    try {
      for await (const chunk of output) {
        packed += chunk.length;
        yield chunk;
      }
    } finally {
      const error = await writing;
      if (error) throw error;
    }
    const descriptor = Buffer.alloc(16);
    descriptor.writeUInt32LE(0x08074b50);
    descriptor.writeUInt32LE(checksum, 4);
    descriptor.writeUInt32LE(packed, 8);
    descriptor.writeUInt32LE(size, 12);
    yield descriptor;

    const entry = Buffer.alloc(46 + name.length);
    entry.writeUInt32LE(0x02014b50);
    entry.writeUInt16LE(20, 4);
    local.copy(entry, 6, 4, 30);
    descriptor.copy(entry, 16, 4);
    entry.writeUInt32LE(offset, 42);
    local.copy(entry, 46, 30);
    directory.push(entry);
    offset += local.length + packed + descriptor.length;
  }
  const index = Buffer.concat(directory);
  yield index;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length, 8);
  end.writeUInt16LE(directory.length, 10);
  end.writeUInt32LE(index.length, 12);
  end.writeUInt32LE(offset, 16);
  yield end;
}
