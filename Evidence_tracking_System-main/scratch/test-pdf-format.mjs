import fs from 'node:fs';

async function testCasePdf(caseNumber) {
  console.log(`\n--- Testing PDF for ${caseNumber} ---`);
  const res = await fetch(`http://localhost:3001/api/court-reports/case/${caseNumber}/pdf`);
  if (!res.ok) {
    console.error(`Error: HTTP ${res.status}:`, await res.text());
    return;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const outFile = `scratch/${caseNumber}-output.pdf`;
  fs.writeFileSync(outFile, buf);
  console.log(`Saved ${outFile} (${buf.length} bytes)`);

  const str = buf.toString('latin1');
  const pageMatches = str.match(/\/Type\s*\/Page\b/g);
  console.log(`Page count: ${pageMatches ? pageMatches.length : 'unknown'}`);
}

async function main() {
  await testCasePdf('INV-2024-0106');
  await testCasePdf('INV-2024-0100');
  await testCasePdf('INV-2024-089');
  await testCasePdf('INV-2024-088');
}

main().catch(console.error);
