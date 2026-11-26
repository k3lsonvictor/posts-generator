export async function readBoundedBody(
  message: Request | Response,
  maxBytes: number,
): Promise<Buffer | null> {
  if (Number(message.headers.get("content-length")) > maxBytes) {
    await message.body?.cancel();
    return null;
  }
  if (!message.body) return Buffer.alloc(0);

  const reader = message.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, size);
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
}
