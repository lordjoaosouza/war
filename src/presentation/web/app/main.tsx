import { render } from 'preact';
import '../shared/styles/index.css';
import { declareDocumentLanguage, messages } from '../shared/i18n/i18n.ts';
import { loadScreen } from './load-screen.ts';
import { SafetyNet } from './safety-net.tsx';

const root = document.getElementById('root')!;

async function open(): Promise<void> {
  const Screen = await loadScreen(location.pathname);
  render(
    <SafetyNet>
      <Screen />
    </SafetyNet>,
    root,
  );
}

declareDocumentLanguage();
open().catch((error: unknown) => {
  console.error(error);
  root.textContent = messages.value.screen.loadingFailed;
});
