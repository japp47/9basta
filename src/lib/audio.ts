let context: AudioContext | undefined;

export function audio(): AudioContext | undefined {
  if (typeof AudioContext === 'undefined') return undefined;
  context ??= new AudioContext();
  // Browsers start it suspended until the visitor presses something. This only ever runs from a press.
  if (context.state === 'suspended') void context.resume();
  return context;
}
