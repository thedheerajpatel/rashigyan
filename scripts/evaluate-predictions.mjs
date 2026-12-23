import fs from 'node:fs';
import { evaluateForecasts } from './lib/evaluate-forecasts.mjs';

try {
  const filename = process.argv[2];
  if (!filename) throw new Error('Usage: node scripts/evaluate-predictions.mjs path/to/private-holdout.json');
  const dataset = JSON.parse(fs.readFileSync(filename, 'utf8'));
  console.log(JSON.stringify(evaluateForecasts(dataset), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
