import { PROJECT_ROOT } from '../output/project-root.ts';
import { createTimedReport } from '../output/report.ts';
import { generateLogo } from './generate-logo.ts';

generateLogo({ outputRoot: PROJECT_ROOT, report: createTimedReport() });
