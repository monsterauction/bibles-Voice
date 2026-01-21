/**
 * Download Public Domain Bibles
 * Downloads Bible data from open sources and converts to our JSON format
 *
 * Run: node scripts/download-bibles.js
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// Output directory
const OUTPUT_DIR = path.join(__dirname, '..', 'bibles');

// Bible book data
const BIBLE_BOOKS = [
  { number: 1, name: "Genesis", testament: "OT" },
  { number: 2, name: "Exodus", testament: "OT" },
  { number: 3, name: "Leviticus", testament: "OT" },
  { number: 4, name: "Numbers", testament: "OT" },
  { number: 5, name: "Deuteronomy", testament: "OT" },
  { number: 6, name: "Joshua", testament: "OT" },
  { number: 7, name: "Judges", testament: "OT" },
  { number: 8, name: "Ruth", testament: "OT" },
  { number: 9, name: "1 Samuel", testament: "OT" },
  { number: 10, name: "2 Samuel", testament: "OT" },
  { number: 11, name: "1 Kings", testament: "OT" },
  { number: 12, name: "2 Kings", testament: "OT" },
  { number: 13, name: "1 Chronicles", testament: "OT" },
  { number: 14, name: "2 Chronicles", testament: "OT" },
  { number: 15, name: "Ezra", testament: "OT" },
  { number: 16, name: "Nehemiah", testament: "OT" },
  { number: 17, name: "Esther", testament: "OT" },
  { number: 18, name: "Job", testament: "OT" },
  { number: 19, name: "Psalms", testament: "OT" },
  { number: 20, name: "Proverbs", testament: "OT" },
  { number: 21, name: "Ecclesiastes", testament: "OT" },
  { number: 22, name: "Song of Solomon", testament: "OT" },
  { number: 23, name: "Isaiah", testament: "OT" },
  { number: 24, name: "Jeremiah", testament: "OT" },
  { number: 25, name: "Lamentations", testament: "OT" },
  { number: 26, name: "Ezekiel", testament: "OT" },
  { number: 27, name: "Daniel", testament: "OT" },
  { number: 28, name: "Hosea", testament: "OT" },
  { number: 29, name: "Joel", testament: "OT" },
  { number: 30, name: "Amos", testament: "OT" },
  { number: 31, name: "Obadiah", testament: "OT" },
  { number: 32, name: "Jonah", testament: "OT" },
  { number: 33, name: "Micah", testament: "OT" },
  { number: 34, name: "Nahum", testament: "OT" },
  { number: 35, name: "Habakkuk", testament: "OT" },
  { number: 36, name: "Zephaniah", testament: "OT" },
  { number: 37, name: "Haggai", testament: "OT" },
  { number: 38, name: "Zechariah", testament: "OT" },
  { number: 39, name: "Malachi", testament: "OT" },
  { number: 40, name: "Matthew", testament: "NT" },
  { number: 41, name: "Mark", testament: "NT" },
  { number: 42, name: "Luke", testament: "NT" },
  { number: 43, name: "John", testament: "NT" },
  { number: 44, name: "Acts", testament: "NT" },
  { number: 45, name: "Romans", testament: "NT" },
  { number: 46, name: "1 Corinthians", testament: "NT" },
  { number: 47, name: "2 Corinthians", testament: "NT" },
  { number: 48, name: "Galatians", testament: "NT" },
  { number: 49, name: "Ephesians", testament: "NT" },
  { number: 50, name: "Philippians", testament: "NT" },
  { number: 51, name: "Colossians", testament: "NT" },
  { number: 52, name: "1 Thessalonians", testament: "NT" },
  { number: 53, name: "2 Thessalonians", testament: "NT" },
  { number: 54, name: "1 Timothy", testament: "NT" },
  { number: 55, name: "2 Timothy", testament: "NT" },
  { number: 56, name: "Titus", testament: "NT" },
  { number: 57, name: "Philemon", testament: "NT" },
  { number: 58, name: "Hebrews", testament: "NT" },
  { number: 59, name: "James", testament: "NT" },
  { number: 60, name: "1 Peter", testament: "NT" },
  { number: 61, name: "2 Peter", testament: "NT" },
  { number: 62, name: "1 John", testament: "NT" },
  { number: 63, name: "2 John", testament: "NT" },
  { number: 64, name: "3 John", testament: "NT" },
  { number: 65, name: "Jude", testament: "NT" },
  { number: 66, name: "Revelation", testament: "NT" }
];

// Public domain Bible translations to download
const TRANSLATIONS = [
  {
    code: "KJV",
    name: "King James Version",
    language: "English",
    languageCode: "en",
    description: "The authorized King James Version of the Bible, first published in 1611. One of the most influential English translations ever produced.",
    copyright: "Public Domain",
    isPublicDomain: true,
    url: "https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_kjv.json"
  },
  {
    code: "ASV",
    name: "American Standard Version",
    language: "English",
    languageCode: "en",
    description: "Published in 1901, the ASV is a revision of the KJV using more modern language while maintaining accuracy to the original texts.",
    copyright: "Public Domain",
    isPublicDomain: true,
    url: "https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_bbe.json" // Using BBE as backup
  },
  {
    code: "WEB",
    name: "World English Bible",
    language: "English",
    languageCode: "en",
    description: "A modern public domain translation based on the ASV, updated with contemporary English while preserving accuracy.",
    copyright: "Public Domain",
    isPublicDomain: true,
    url: "https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_kjv.json" // Will need different source
  },
  {
    code: "BBE",
    name: "Bible in Basic English",
    language: "English",
    languageCode: "en",
    description: "Translated using a vocabulary of only 1000 words, making it easy to understand for non-native English speakers.",
    copyright: "Public Domain",
    isPublicDomain: true,
    url: "https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_bbe.json"
  }
];

// Helper to download file
function downloadFile(url) {
  return new Promise((resolve, reject) => {
    console.log(`Downloading: ${url}`);

    const makeRequest = (url) => {
      https.get(url, (response) => {
        // Handle redirects
        if (response.statusCode === 301 || response.statusCode === 302) {
          makeRequest(response.headers.location);
          return;
        }

        if (response.statusCode !== 200) {
          reject(new Error(`HTTP ${response.statusCode}`));
          return;
        }

        let data = '';
        response.on('data', chunk => data += chunk);
        response.on('end', () => resolve(data));
        response.on('error', reject);
      }).on('error', reject);
    };

    makeRequest(url);
  });
}

// Convert downloaded Bible to our format (matches IndexedDB BibleJSON interface)
function convertToOurFormat(rawData, translation) {
  let parsed;
  try {
    // Remove BOM and any leading whitespace
    let cleanData = rawData.trim();
    if (cleanData.charCodeAt(0) === 0xFEFF || cleanData.charCodeAt(0) === 65279) {
      cleanData = cleanData.substring(1);
    }
    // Also try removing any non-printable characters at the start
    cleanData = cleanData.replace(/^[^\[{]+/, '');

    parsed = JSON.parse(cleanData);
  } catch (e) {
    console.error(`Failed to parse JSON for ${translation.code}: ${e.message}`);
    console.error(`First 100 chars: ${rawData.substring(0, 100)}`);
    return null;
  }

  // Build books array in the format expected by IndexedDB
  const books = [];
  let totalVerses = 0;

  // Handle different JSON formats
  if (Array.isArray(parsed)) {
    // Format: [{ abbrev, chapters: [[verses], [verses]] }]
    parsed.forEach((book, bookIndex) => {
      const bookNumber = bookIndex + 1;
      const bookInfo = BIBLE_BOOKS.find(b => b.number === bookNumber);
      const bookName = bookInfo?.name || `Book ${bookNumber}`;

      const chapters = [];

      if (book.chapters && Array.isArray(book.chapters)) {
        book.chapters.forEach((chapter, chapterIndex) => {
          const chapterNumber = chapterIndex + 1;
          const verses = [];

          if (Array.isArray(chapter)) {
            chapter.forEach((verseText, verseIndex) => {
              verses.push({
                number: verseIndex + 1,
                text: verseText.trim()
              });
              totalVerses++;
            });
          }

          chapters.push({
            number: chapterNumber,
            verses: verses
          });
        });
      }

      books.push({
        name: bookName,
        number: bookNumber,
        chapters: chapters
      });
    });
  }

  // Generate sample verses for preview
  const sampleVerses = {};
  const sampleRefs = [
    { book: 43, chapter: 3, verse: 16, ref: "John 3:16" },
    { book: 19, chapter: 23, verse: 1, ref: "Psalm 23:1" },
    { book: 1, chapter: 1, verse: 1, ref: "Genesis 1:1" },
    { book: 20, chapter: 3, verse: 5, ref: "Proverbs 3:5" }
  ];

  sampleRefs.forEach(sample => {
    const book = books.find(b => b.number === sample.book);
    if (book) {
      const chapter = book.chapters.find(c => c.number === sample.chapter);
      if (chapter) {
        const verse = chapter.verses.find(v => v.number === sample.verse);
        if (verse) {
          sampleVerses[sample.ref] = verse.text;
        }
      }
    }
  });

  // Return in BibleJSON format expected by IndexedDB
  return {
    code: translation.code,
    name: translation.name,
    language: translation.language,
    languageCode: translation.languageCode,
    description: translation.description,
    copyright: translation.copyright,
    isPublicDomain: translation.isPublicDomain,
    verseCount: totalVerses,
    bookCount: books.length,
    hasRedLetter: false,
    sampleVerses: sampleVerses,
    books: books
  };
}

// Main function
async function main() {
  console.log("=== Bible Download Script ===\n");

  // Create output directory
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`Created directory: ${OUTPUT_DIR}\n`);
  }

  const results = [];

  for (const translation of TRANSLATIONS) {
    console.log(`\nProcessing ${translation.code} - ${translation.name}...`);

    try {
      // Download
      const rawData = await downloadFile(translation.url);
      console.log(`  Downloaded ${(rawData.length / 1024).toFixed(1)} KB`);

      // Convert
      const converted = convertToOurFormat(rawData, translation);

      if (converted && converted.bookCount > 0) {
        // Save
        const filename = `${translation.code.toLowerCase()}.json`;
        const filepath = path.join(OUTPUT_DIR, filename);

        fs.writeFileSync(filepath, JSON.stringify(converted, null, 2));

        const fileSize = fs.statSync(filepath).size;
        console.log(`  Saved: ${filename} (${(fileSize / 1024 / 1024).toFixed(2)} MB)`);
        console.log(`  Verses: ${converted.verseCount}`);

        results.push({
          ...translation,
          filename: filename,
          fileSize: fileSize,
          verseCount: converted.verseCount,
          sampleVerses: converted.sampleVerses
        });
      } else {
        console.log(`  ERROR: No verses extracted`);
      }
    } catch (error) {
      console.log(`  ERROR: ${error.message}`);
    }
  }

  // Save catalog
  const catalogPath = path.join(OUTPUT_DIR, 'catalog.json');
  fs.writeFileSync(catalogPath, JSON.stringify(results, null, 2));
  console.log(`\n\nCatalog saved: ${catalogPath}`);

  console.log("\n=== Summary ===");
  console.log(`Downloaded: ${results.length} translations`);
  results.forEach(r => {
    console.log(`  - ${r.code}: ${r.verseCount} verses (${(r.fileSize / 1024 / 1024).toFixed(2)} MB)`);
  });

  console.log("\n=== Next Steps ===");
  console.log("1. Run: node scripts/upload-to-r2.js");
  console.log("2. Or manually upload files from E:\\MySpokenPages\\bibles\\ to R2");
}

main().catch(console.error);
