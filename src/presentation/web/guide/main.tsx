import { render } from 'preact';
import '../shared/styles/index.css';
import { locale } from '../shared/i18n/i18n.ts';
import { GuidePage } from './guide-page.tsx';

locale.value = 'en';
render(<GuidePage />, document.getElementById('root')!);
