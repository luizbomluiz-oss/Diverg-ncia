const fs = require('fs');
let content = fs.readFileSync('src/data/brazilLocationsData.ts', 'utf8');

const missingData = fs.readFileSync('missing_states.txt', 'utf8');

// The file ends with:
// export function getMicroregionsForState(uf: string): BrazilMicroregionInfo[] {
// We can insert missingData right before this function.

content = content.replace('export function getMicroregionsForState', missingData + '\nexport function getMicroregionsForState');
fs.writeFileSync('src/data/brazilLocationsData.ts', content);
