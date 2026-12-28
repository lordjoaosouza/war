export class FakeAudioDevice extends EventTarget {
  state: AudioContextState = 'suspended';

  async resume(): Promise<void> {
    this.change('running');
  }

  change(state: AudioContextState): void {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}
