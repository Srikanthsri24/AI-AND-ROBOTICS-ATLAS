/** Browser reference for bluetooth_home.ino. Timing uses nominal 9600-baud
 * 8N1 frames rounded to 1042 µs; this is not an AVR instruction-cycle model. */
export interface HomeOutputs { room: boolean; porch: boolean }
export interface HomeReply {
  outputs: HomeOutputs; intended: string; received: string; elapsedUs: number;
  complete: boolean; ignored: boolean;
}
/** Half-open RTS-HIGH intervals measured from entry into this command. */
export type HomeRtsWindows = readonly (readonly [number, number])[];
export function homeFirmwareCommand(previous: HomeOutputs, byte: number, high: HomeRtsWindows = []): HomeReply {
  if (!Number.isInteger(byte) || byte < 0 || byte > 255) throw new RangeError('Expected one UART byte');
  if (high.some(([a,b]) => !Number.isFinite(a) || a < 0 || b <= a || Number.isNaN(b))) throw new RangeError('Invalid RTS interval');
  const outputs = { room: previous.room, porch: previous.porch };
  const command = String.fromCharCode(byte);
  if (command === '\r' || command === '\n') return { outputs, intended: '', received: '', elapsedUs: 0, complete: true, ignored: true };
  let valid = true;
  switch (command) {
    case '1': outputs.room = true; break;
    case '0': outputs.room = false; break;
    case 'P': outputs.porch = true; break;
    case 'p': outputs.porch = false; break;
    case 'S': outputs.room = outputs.porch = false; break;
    case '?': break;
    default: valid = false;
  }
  const intended = valid ? `R${Number(outputs.room)} P${Number(outputs.porch)}\n` : 'ERR\n';
  let elapsedUs = 0, received = '';
  const blocked = () => high.some(([a,b]) => elapsedUs >= a && elapsedUs < b);
  for (const character of intended) {
    // The sketch shares one millis() budget across all reply bytes. It only
    // checks that budget while RTS is HIGH: a late LOW still permits a write.
    while (blocked() && Math.floor(elapsedUs / 1000) < 500) elapsedUs += 1000;
    if (blocked()) break;
    received += character;
    elapsedUs += 1042;
  }
  return { outputs, intended, received, elapsedUs, complete: received === intended, ignored: false };
}
