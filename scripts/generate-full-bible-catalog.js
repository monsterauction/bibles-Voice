/**
 * Generate Full Bible Catalog from SQLite Files
 * Scans all 5000+ SQLite Bible files and creates a comprehensive catalog
 *
 * Run: node scripts/generate-full-bible-catalog.js
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execSync } = require('child_process');

// Source directory with SQLite files
const SQLITE_DIR = 'E:\\Bible_Versions_CONVERTED\\sqlite';
const OUTPUT_DIR = 'E:\\Bible_Versions_CONVERTED';

// Language code mapping
const LANGUAGE_MAP = {
  'af': 'Afrikaans',
  'am': 'Amharic',
  'ar': 'Arabic',
  'bg': 'Bulgarian',
  'cs': 'Czech',
  'da': 'Danish',
  'de': 'German',
  'el': 'Greek',
  'en': 'English',
  'es': 'Spanish',
  'et': 'Estonian',
  'fi': 'Finnish',
  'fr': 'French',
  'he': 'Hebrew',
  'hi': 'Hindi',
  'hr': 'Croatian',
  'hu': 'Hungarian',
  'id': 'Indonesian',
  'it': 'Italian',
  'ja': 'Japanese',
  'ko': 'Korean',
  'la': 'Latin',
  'lt': 'Lithuanian',
  'lv': 'Latvian',
  'mk': 'Macedonian',
  'ml': 'Malayalam',
  'my': 'Myanmar',
  'nl': 'Dutch',
  'no': 'Norwegian',
  'pl': 'Polish',
  'pt': 'Portuguese',
  'ro': 'Romanian',
  'ru': 'Russian',
  'sk': 'Slovak',
  'sl': 'Slovenian',
  'sr': 'Serbian',
  'sv': 'Swedish',
  'sw': 'Swahili',
  'ta': 'Tamil',
  'te': 'Telugu',
  'th': 'Thai',
  'tl': 'Tagalog',
  'tr': 'Turkish',
  'uk': 'Ukrainian',
  'ur': 'Urdu',
  'vi': 'Vietnamese',
  'zh': 'Chinese',
};

// Known free tier Bibles (public domain)
const FREE_TIER_CODES = ['KJV', 'ASV', 'WEB', 'BBE', 'YLT', 'DARBY', 'WBS', 'DRA'];

// Extract metadata from filename
function parseFilename(filename) {
  // Remove .sqlite.gz extension
  const baseName = filename.replace('.sqlite.gz', '');

  // Extract source prefix (before first underscore)
  const parts = baseName.split('_');
  const source = parts[0];

  // Check for language code pattern (xx_LANG_NAME)
  let languageCode = 'en';
  let name = baseName;

  // Look for language code in format: source_xx_NAME
  if (parts.length >= 3 && parts[1].length === 2) {
    languageCode = parts[1].toLowerCase();
    name = parts.slice(2).join(' ').replace(/_/g, ' ');
  } else if (parts.length >= 2) {
    name = parts.slice(1).join(' ').replace(/_/g, ' ');
  }

  // Clean up name
  name = name
    .replace(/\s+/g, ' ')
    .replace(/\(|\)/g, '')
    .trim();

  // Generate code from name
  const code = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '_')
    .replace(/_+/g, '_')
    .substring(0, 20);

  return {
    source,
    languageCode,
    language: LANGUAGE_MAP[languageCode] || languageCode.toUpperCase(),
    name,
    code,
  };
}

// Get file stats
function getFileStats(filepath) {
  try {
    const stats = fs.statSync(filepath);
    return {
      compressedSize: stats.size,
      mtime: stats.mtime,
    };
  } catch (e) {
    return { compressedSize: 0, mtime: new Date() };
  }
}

// Quick metadata extraction without full SQLite parsing
function extractQuickMetadata(filepath) {
  try {
    // Decompress to temp file
    const gzData = fs.readFileSync(filepath);
    const sqliteData = zlib.gunzipSync(gzData);

    // Get uncompressed size
    const uncompressedSize = sqliteData.length;

    // Write temp file for sqlite3 query
    const tempPath = path.join(process.env.TEMP || '/tmp', 'temp_bible.sqlite');
    fs.writeFileSync(tempPath, sqliteData);

    // Query verse count
    let verseCount = 0;
    let bookCount = 0;
    let chapterCount = 0;

    try {
      const result = execSync(`sqlite3 "${tempPath}" "SELECT COUNT(*) FROM verses"`, { encoding: 'utf8' });
      verseCount = parseInt(result.trim()) || 0;
    } catch (e) {
      // Try alternative table name
      try {
        const result = execSync(`sqlite3 "${tempPath}" "SELECT COUNT(*) FROM verse"`, { encoding: 'utf8' });
        verseCount = parseInt(result.trim()) || 0;
      } catch (e2) {
        verseCount = 0;
      }
    }

    // Clean up
    try { fs.unlinkSync(tempPath); } catch (e) {}

    return {
      uncompressedSize,
      verseCount,
      bookCount,
      chapterCount,
    };
  } catch (e) {
    return {
      uncompressedSize: 0,
      verseCount: 0,
      bookCount: 0,
      chapterCount: 0,
    };
  }
}

async function main() {
  console.log('=== Generating Full Bible Catalog ===\n');

  // Get list of all SQLite files
  const files = fs.readdirSync(SQLITE_DIR)
    .filter(f => f.endsWith('.sqlite.gz'))
    .sort();

  console.log(`Found ${files.length} SQLite Bible files\n`);

  const catalog = [];
  const languageStats = {};
  const sourceStats = {};
  let totalSize = 0;
  let processedCount = 0;

  for (const file of files) {
    processedCount++;
    const filepath = path.join(SQLITE_DIR, file);

    // Parse filename for metadata
    const parsed = parseFilename(file);
    const fileStats = getFileStats(filepath);

    // Progress indicator
    if (processedCount % 100 === 0) {
      console.log(`Processing: ${processedCount}/${files.length} (${file})`);
    }

    // Build catalog entry
    const entry = {
      filename: file,
      code: parsed.code,
      name: parsed.name,
      language: parsed.language,
      languageCode: parsed.languageCode,
      source: parsed.source,
      compressedSize: fileStats.compressedSize,
      isFreeTier: FREE_TIER_CODES.includes(parsed.code),
      isPublicDomain: FREE_TIER_CODES.includes(parsed.code),
    };

    catalog.push(entry);
    totalSize += fileStats.compressedSize;

    // Track stats
    languageStats[parsed.language] = (languageStats[parsed.language] || 0) + 1;
    sourceStats[parsed.source] = (sourceStats[parsed.source] || 0) + 1;
  }

  // Sort catalog by language, then name
  catalog.sort((a, b) => {
    if (a.language !== b.language) return a.language.localeCompare(b.language);
    return a.name.localeCompare(b.name);
  });

  // Generate summary
  const summary = {
    generatedAt: new Date().toISOString(),
    totalTranslations: catalog.length,
    totalSizeBytes: totalSize,
    totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
    totalSizeGB: (totalSize / 1024 / 1024 / 1024).toFixed(2),
    freeTierCount: catalog.filter(c => c.isFreeTier).length,
    languageCount: Object.keys(languageStats).length,
    languages: languageStats,
    sources: sourceStats,
  };

  // Output files
  const catalogPath = path.join(OUTPUT_DIR, 'bible_catalog_full.json');
  const summaryPath = path.join(OUTPUT_DIR, 'bible_catalog_summary.json');

  // Full catalog
  fs.writeFileSync(catalogPath, JSON.stringify({
    ...summary,
    translations: catalog,
  }, null, 2));

  // Summary only (for quick loading)
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

  console.log('\n=== Catalog Generated ===\n');
  console.log(`Total Translations: ${summary.totalTranslations}`);
  console.log(`Total Size: ${summary.totalSizeGB} GB`);
  console.log(`Languages: ${summary.languageCount}`);
  console.log(`Free Tier: ${summary.freeTierCount}`);
  console.log(`\nOutput: ${catalogPath}`);
  console.log(`Summary: ${summaryPath}`);

  console.log('\n=== Top Languages ===');
  const sortedLangs = Object.entries(languageStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);
  sortedLangs.forEach(([lang, count]) => {
    console.log(`  ${lang}: ${count}`);
  });

  console.log('\n=== Sources ===');
  Object.entries(sourceStats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([source, count]) => {
      console.log(`  ${source}: ${count}`);
    });
}

main().catch(console.error);
