/**
 * Bible Conversion Script
 *
 * Converts various Bible database formats to the JSON format needed by My Spoken Pages.
 *
 * Supported input formats:
 * - SQLite databases
 * - CSV files
 * - JSON files (different structures)
 *
 * Output: Single JSON file per translation ready for upload to R2
 *
 * Usage:
 *   node convert-bible.js <input-file> <output-dir> [options]
 *
 * Examples:
 *   node convert-bible.js bible.sqlite ./output
 *   node convert-bible.js kjv.csv ./output --code KJV --name "King James Version"
 */

const fs = require('fs');
const path = require('path');

// Check for sqlite3 - optional dependency
let sqlite3;
try {
  sqlite3 = require('better-sqlite3');
} catch {
  console.log('Note: better-sqlite3 not installed. SQLite support disabled.');
  console.log('Install with: npm install better-sqlite3');
}

// Standard Bible book data
const BIBLE_BOOKS = [
  { number: 1, name: "Genesis", abbrev: ["Gen", "Ge", "Gn"] },
  { number: 2, name: "Exodus", abbrev: ["Exod", "Ex", "Exo"] },
  { number: 3, name: "Leviticus", abbrev: ["Lev", "Le", "Lv"] },
  { number: 4, name: "Numbers", abbrev: ["Num", "Nu", "Nm", "Nb"] },
  { number: 5, name: "Deuteronomy", abbrev: ["Deut", "Dt", "De"] },
  { number: 6, name: "Joshua", abbrev: ["Josh", "Jos", "Jsh"] },
  { number: 7, name: "Judges", abbrev: ["Judg", "Jdg", "Jg", "Jdgs"] },
  { number: 8, name: "Ruth", abbrev: ["Ruth", "Rth", "Ru"] },
  { number: 9, name: "1 Samuel", abbrev: ["1Sam", "1 Sam", "1Sa", "1 Sa", "1S"] },
  { number: 10, name: "2 Samuel", abbrev: ["2Sam", "2 Sam", "2Sa", "2 Sa", "2S"] },
  { number: 11, name: "1 Kings", abbrev: ["1Kgs", "1 Kgs", "1Ki", "1 Ki", "1K"] },
  { number: 12, name: "2 Kings", abbrev: ["2Kgs", "2 Kgs", "2Ki", "2 Ki", "2K"] },
  { number: 13, name: "1 Chronicles", abbrev: ["1Chr", "1 Chr", "1Ch", "1 Ch"] },
  { number: 14, name: "2 Chronicles", abbrev: ["2Chr", "2 Chr", "2Ch", "2 Ch"] },
  { number: 15, name: "Ezra", abbrev: ["Ezra", "Ezr", "Ez"] },
  { number: 16, name: "Nehemiah", abbrev: ["Neh", "Ne"] },
  { number: 17, name: "Esther", abbrev: ["Esth", "Est", "Es"] },
  { number: 18, name: "Job", abbrev: ["Job", "Jb"] },
  { number: 19, name: "Psalms", abbrev: ["Ps", "Psalm", "Psa", "Psm", "Pss"] },
  { number: 20, name: "Proverbs", abbrev: ["Prov", "Pro", "Prv", "Pr"] },
  { number: 21, name: "Ecclesiastes", abbrev: ["Eccl", "Ecc", "Ec", "Qoh"] },
  { number: 22, name: "Song of Solomon", abbrev: ["Song", "SOS", "SS", "Cant"] },
  { number: 23, name: "Isaiah", abbrev: ["Isa", "Is"] },
  { number: 24, name: "Jeremiah", abbrev: ["Jer", "Je", "Jr"] },
  { number: 25, name: "Lamentations", abbrev: ["Lam", "La"] },
  { number: 26, name: "Ezekiel", abbrev: ["Ezek", "Eze", "Ezk"] },
  { number: 27, name: "Daniel", abbrev: ["Dan", "Da", "Dn"] },
  { number: 28, name: "Hosea", abbrev: ["Hos", "Ho"] },
  { number: 29, name: "Joel", abbrev: ["Joel", "Jl"] },
  { number: 30, name: "Amos", abbrev: ["Amos", "Am"] },
  { number: 31, name: "Obadiah", abbrev: ["Obad", "Ob"] },
  { number: 32, name: "Jonah", abbrev: ["Jonah", "Jon", "Jnh"] },
  { number: 33, name: "Micah", abbrev: ["Mic", "Mc"] },
  { number: 34, name: "Nahum", abbrev: ["Nah", "Na"] },
  { number: 35, name: "Habakkuk", abbrev: ["Hab", "Hb"] },
  { number: 36, name: "Zephaniah", abbrev: ["Zeph", "Zep", "Zp"] },
  { number: 37, name: "Haggai", abbrev: ["Hag", "Hg"] },
  { number: 38, name: "Zechariah", abbrev: ["Zech", "Zec", "Zc"] },
  { number: 39, name: "Malachi", abbrev: ["Mal", "Ml"] },
  { number: 40, name: "Matthew", abbrev: ["Matt", "Mt"] },
  { number: 41, name: "Mark", abbrev: ["Mark", "Mrk", "Mk", "Mr"] },
  { number: 42, name: "Luke", abbrev: ["Luke", "Luk", "Lk"] },
  { number: 43, name: "John", abbrev: ["John", "Joh", "Jn"] },
  { number: 44, name: "Acts", abbrev: ["Acts", "Act", "Ac"] },
  { number: 45, name: "Romans", abbrev: ["Rom", "Ro", "Rm"] },
  { number: 46, name: "1 Corinthians", abbrev: ["1Cor", "1 Cor", "1Co", "1 Co"] },
  { number: 47, name: "2 Corinthians", abbrev: ["2Cor", "2 Cor", "2Co", "2 Co"] },
  { number: 48, name: "Galatians", abbrev: ["Gal", "Ga"] },
  { number: 49, name: "Ephesians", abbrev: ["Eph", "Ephes"] },
  { number: 50, name: "Philippians", abbrev: ["Phil", "Php", "Pp"] },
  { number: 51, name: "Colossians", abbrev: ["Col", "Co"] },
  { number: 52, name: "1 Thessalonians", abbrev: ["1Thess", "1 Thess", "1Th", "1 Th"] },
  { number: 53, name: "2 Thessalonians", abbrev: ["2Thess", "2 Thess", "2Th", "2 Th"] },
  { number: 54, name: "1 Timothy", abbrev: ["1Tim", "1 Tim", "1Ti", "1 Ti"] },
  { number: 55, name: "2 Timothy", abbrev: ["2Tim", "2 Tim", "2Ti", "2 Ti"] },
  { number: 56, name: "Titus", abbrev: ["Titus", "Tit", "Ti"] },
  { number: 57, name: "Philemon", abbrev: ["Phlm", "Phm", "Pm"] },
  { number: 58, name: "Hebrews", abbrev: ["Heb", "He"] },
  { number: 59, name: "James", abbrev: ["Jas", "Jm"] },
  { number: 60, name: "1 Peter", abbrev: ["1Pet", "1 Pet", "1Pe", "1 Pe", "1P"] },
  { number: 61, name: "2 Peter", abbrev: ["2Pet", "2 Pet", "2Pe", "2 Pe", "2P"] },
  { number: 62, name: "1 John", abbrev: ["1John", "1 John", "1Jn", "1 Jn", "1J"] },
  { number: 63, name: "2 John", abbrev: ["2John", "2 John", "2Jn", "2 Jn", "2J"] },
  { number: 64, name: "3 John", abbrev: ["3John", "3 John", "3Jn", "3 Jn", "3J"] },
  { number: 65, name: "Jude", abbrev: ["Jude", "Jud", "Jd"] },
  { number: 66, name: "Revelation", abbrev: ["Rev", "Re", "Rv"] },
];

/**
 * Find book number from name or abbreviation
 */
function findBookNumber(bookName) {
  const normalized = bookName.trim();

  // Try exact match first
  for (const book of BIBLE_BOOKS) {
    if (book.name.toLowerCase() === normalized.toLowerCase()) {
      return book.number;
    }
    for (const abbrev of book.abbrev) {
      if (abbrev.toLowerCase() === normalized.toLowerCase()) {
        return book.number;
      }
    }
  }

  // Try number if it's a numeric string
  const num = parseInt(normalized);
  if (!isNaN(num) && num >= 1 && num <= 66) {
    return num;
  }

  return null;
}

/**
 * Get book name from number
 */
function getBookName(bookNumber) {
  const book = BIBLE_BOOKS.find(b => b.number === bookNumber);
  return book ? book.name : `Book ${bookNumber}`;
}

/**
 * Convert SQLite database to JSON
 */
function convertSQLite(inputPath, options) {
  if (!sqlite3) {
    throw new Error('SQLite support requires better-sqlite3. Install with: npm install better-sqlite3');
  }

  const db = sqlite3(inputPath, { readonly: true });

  // Try to detect table structure
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log('Found tables:', tables.map(t => t.name).join(', '));

  // Common table/column patterns
  const versesTable = tables.find(t =>
    /verse/i.test(t.name) || /bible/i.test(t.name) || /scripture/i.test(t.name)
  );

  if (!versesTable) {
    throw new Error('Could not find verses table. Tables found: ' + tables.map(t => t.name).join(', '));
  }

  // Get columns
  const columns = db.prepare(`PRAGMA table_info(${versesTable.name})`).all();
  console.log(`Columns in ${versesTable.name}:`, columns.map(c => c.name).join(', '));

  // Try to identify columns
  const bookCol = columns.find(c => /book/i.test(c.name))?.name;
  const chapterCol = columns.find(c => /chapter/i.test(c.name) || c.name === 'c')?.name;
  const verseCol = columns.find(c => /verse/i.test(c.name) && !/text/i.test(c.name) || c.name === 'v')?.name;
  const textCol = columns.find(c => /text/i.test(c.name) || /content/i.test(c.name) || c.name === 't')?.name;

  if (!bookCol || !chapterCol || !verseCol || !textCol) {
    throw new Error(`Could not identify required columns. Found: book=${bookCol}, chapter=${chapterCol}, verse=${verseCol}, text=${textCol}`);
  }

  console.log(`Using columns: book=${bookCol}, chapter=${chapterCol}, verse=${verseCol}, text=${textCol}`);

  // Query all verses
  const rows = db.prepare(`SELECT ${bookCol}, ${chapterCol}, ${verseCol}, ${textCol} FROM ${versesTable.name} ORDER BY ${bookCol}, ${chapterCol}, ${verseCol}`).all();

  db.close();

  // Convert to our format
  const booksMap = new Map();

  for (const row of rows) {
    const bookNum = typeof row[bookCol] === 'number' ? row[bookCol] : findBookNumber(String(row[bookCol]));
    if (!bookNum) {
      console.warn(`Unknown book: ${row[bookCol]}`);
      continue;
    }

    if (!booksMap.has(bookNum)) {
      booksMap.set(bookNum, {
        name: getBookName(bookNum),
        number: bookNum,
        chapters: new Map()
      });
    }

    const book = booksMap.get(bookNum);
    const chapterNum = parseInt(row[chapterCol]);

    if (!book.chapters.has(chapterNum)) {
      book.chapters.set(chapterNum, {
        number: chapterNum,
        verses: []
      });
    }

    book.chapters.get(chapterNum).verses.push({
      number: parseInt(row[verseCol]),
      text: String(row[textCol]).trim()
    });
  }

  // Convert maps to arrays
  const books = Array.from(booksMap.values())
    .sort((a, b) => a.number - b.number)
    .map(book => ({
      ...book,
      chapters: Array.from(book.chapters.values())
        .sort((a, b) => a.number - b.number)
        .map(ch => ({
          ...ch,
          verses: ch.verses.sort((a, b) => a.number - b.number)
        }))
    }));

  return {
    code: options.code || 'UNKNOWN',
    name: options.name || 'Unknown Translation',
    language: options.language || 'English',
    books
  };
}

/**
 * Convert CSV file to JSON
 * Expected format: book,chapter,verse,text
 */
function convertCSV(inputPath, options) {
  const content = fs.readFileSync(inputPath, 'utf-8');
  const lines = content.split('\n').filter(l => l.trim());

  // Skip header if present
  const startIndex = /book/i.test(lines[0]) ? 1 : 0;

  const booksMap = new Map();

  for (let i = startIndex; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length < 4) continue;

    const [bookRaw, chapterRaw, verseRaw, ...textParts] = parts;
    const text = textParts.join(',').replace(/^["']|["']$/g, '').trim();

    const bookNum = findBookNumber(bookRaw.trim());
    if (!bookNum) continue;

    if (!booksMap.has(bookNum)) {
      booksMap.set(bookNum, {
        name: getBookName(bookNum),
        number: bookNum,
        chapters: new Map()
      });
    }

    const book = booksMap.get(bookNum);
    const chapterNum = parseInt(chapterRaw);

    if (!book.chapters.has(chapterNum)) {
      book.chapters.set(chapterNum, {
        number: chapterNum,
        verses: []
      });
    }

    book.chapters.get(chapterNum).verses.push({
      number: parseInt(verseRaw),
      text
    });
  }

  const books = Array.from(booksMap.values())
    .sort((a, b) => a.number - b.number)
    .map(book => ({
      ...book,
      chapters: Array.from(book.chapters.values())
        .sort((a, b) => a.number - b.number)
    }));

  return {
    code: options.code || 'UNKNOWN',
    name: options.name || 'Unknown Translation',
    language: options.language || 'English',
    books
  };
}

/**
 * Generate sample verses for preview
 */
function generateSampleVerses(bible) {
  const samples = {};

  // John 3:16
  const john = bible.books.find(b => b.number === 43);
  if (john) {
    const ch3 = john.chapters.find(c => c.number === 3);
    if (ch3) {
      const v16 = ch3.verses.find(v => v.number === 16);
      if (v16) samples["John 3:16"] = v16.text;
    }
  }

  // Psalm 23:1
  const psalms = bible.books.find(b => b.number === 19);
  if (psalms) {
    const ch23 = psalms.chapters.find(c => c.number === 23);
    if (ch23) {
      const v1 = ch23.verses.find(v => v.number === 1);
      if (v1) samples["Psalm 23:1"] = v1.text;
    }
  }

  // Genesis 1:1
  const genesis = bible.books.find(b => b.number === 1);
  if (genesis) {
    const ch1 = genesis.chapters.find(c => c.number === 1);
    if (ch1) {
      const v1 = ch1.verses.find(v => v.number === 1);
      if (v1) samples["Genesis 1:1"] = v1.text;
    }
  }

  return samples;
}

/**
 * Count total verses
 */
function countVerses(bible) {
  let count = 0;
  for (const book of bible.books) {
    for (const chapter of book.chapters) {
      count += chapter.verses.length;
    }
  }
  return count;
}

/**
 * Main conversion function
 */
function convert(inputPath, outputDir, options = {}) {
  const ext = path.extname(inputPath).toLowerCase();

  let bible;

  switch (ext) {
    case '.sqlite':
    case '.db':
    case '.sqlite3':
      bible = convertSQLite(inputPath, options);
      break;
    case '.csv':
      bible = convertCSV(inputPath, options);
      break;
    case '.json':
      // Assume it's already in a compatible format, just validate
      bible = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
      if (!bible.code) bible.code = options.code || 'UNKNOWN';
      if (!bible.name) bible.name = options.name || 'Unknown Translation';
      if (!bible.language) bible.language = options.language || 'English';
      break;
    default:
      throw new Error(`Unsupported file format: ${ext}`);
  }

  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Write output
  const outputPath = path.join(outputDir, `${bible.code}.json`);
  fs.writeFileSync(outputPath, JSON.stringify(bible, null, 2));

  // Generate stats
  const verseCount = countVerses(bible);
  const samples = generateSampleVerses(bible);
  const fileSize = fs.statSync(outputPath).size;

  console.log('\n=== Conversion Complete ===');
  console.log(`Code: ${bible.code}`);
  console.log(`Name: ${bible.name}`);
  console.log(`Language: ${bible.language}`);
  console.log(`Books: ${bible.books.length}`);
  console.log(`Verses: ${verseCount}`);
  console.log(`File size: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Output: ${outputPath}`);
  console.log('\nSample verses:');
  for (const [ref, text] of Object.entries(samples)) {
    console.log(`  ${ref}: "${text.substring(0, 60)}..."`);
  }

  // Return metadata for catalog
  return {
    code: bible.code,
    name: bible.name,
    language: bible.language,
    bookCount: bible.books.length,
    verseCount,
    fileSize,
    sampleVerses: samples,
    filePath: outputPath
  };
}

// CLI
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log(`
Bible Conversion Script for My Spoken Pages

Usage:
  node convert-bible.js <input-file> <output-dir> [options]

Options:
  --code <CODE>       Translation code (e.g., KJV, NIV, ESV)
  --name <NAME>       Translation name (e.g., "King James Version")
  --language <LANG>   Language (default: English)

Examples:
  node convert-bible.js bible.sqlite ./output --code KJV --name "King James Version"
  node convert-bible.js verses.csv ./output --code WEB --name "World English Bible"
    `);
    process.exit(1);
  }

  const inputPath = args[0];
  const outputDir = args[1];

  // Parse options
  const options = {};
  for (let i = 2; i < args.length; i++) {
    if (args[i] === '--code' && args[i + 1]) {
      options.code = args[++i];
    } else if (args[i] === '--name' && args[i + 1]) {
      options.name = args[++i];
    } else if (args[i] === '--language' && args[i + 1]) {
      options.language = args[++i];
    }
  }

  try {
    convert(inputPath, outputDir, options);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

module.exports = { convert, BIBLE_BOOKS, findBookNumber, getBookName };
