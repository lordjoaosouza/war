import { PROJECT_ROOT } from '../output/project-root.ts';
import { createTimedReport } from '../output/report.ts';
import { FULL_WIDTH } from './full-width.ts';
import { generateWorld } from './generate-world.ts';

const [width = FULL_WIDTH] = process.argv.slice(2).map(Number);

generateWorld({ width, outputRoot: PROJECT_ROOT, report: createTimedReport() });
