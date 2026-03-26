import fs from 'fs';

async function fetchCSV() {
  try {
    const res = await fetch('https://docs.google.com/spreadsheets/d/e/2PACX-1vQebZrIOwelNa9ALpM83N50gjelGwa1PJe0Zq9Ni8lgR9h5qOMQok7AZ2WabmPoaitcvoC8OVkLXtpy/pub?output=csv');
    const text = await res.text();
    
    // Simple CSV parser
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      
      // Handle quotes in CSV
      const row = [];
      let inQuotes = false;
      let currentVal = '';
      for (let j = 0; j < lines[i].length; j++) {
        const char = lines[i][j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          row.push(currentVal.trim());
          currentVal = '';
        } else {
          currentVal += char;
        }
      }
      row.push(currentVal.trim());
      
      const obj = {};
      headers.forEach((h, index) => {
        obj[h] = row[index] || '';
      });
      data.push(obj);
    }
    
    fs.writeFileSync('./src/perfumes.json', JSON.stringify(data, null, 2));
    console.log('Saved to src/perfumes.json, count:', data.length);
  } catch (e) {
    console.error(e);
  }
}
fetchCSV();
