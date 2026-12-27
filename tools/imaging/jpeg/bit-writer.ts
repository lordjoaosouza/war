const BITS_PER_BYTE = 8;
const MARKER_PREFIX = 0xff;
const STUFFING = 0x00;

export class BitWriter {
  private readonly bytes: number[] = [];
  private pendingByte = 0;
  private pendingBits = 0;

  write(value: number, length: number): void {
    for (let shift = length - 1; shift >= 0; shift--) this.writeBit((value >> shift) & 1);
  }

  finish(): Buffer {
    const missingBits = (BITS_PER_BYTE - this.pendingBits) % BITS_PER_BYTE;
    this.write((1 << missingBits) - 1, missingBits);
    return Buffer.from(this.bytes);
  }

  private writeBit(bit: number): void {
    this.pendingByte = (this.pendingByte << 1) | bit;
    this.pendingBits++;
    if (this.pendingBits < BITS_PER_BYTE) return;
    this.bytes.push(this.pendingByte);
    if (this.pendingByte === MARKER_PREFIX) this.bytes.push(STUFFING);
    this.pendingByte = 0;
    this.pendingBits = 0;
  }
}
