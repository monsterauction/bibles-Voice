/**
 * Bible Brain API Integration
 * Access audio/video Bibles from Faith Comes By Hearing
 *
 * License: FREE for apps where content is free to end users
 * API Docs: https://www.faithcomesbyhearing.com/bible-brain/developer-documentation
 * Register: https://4.dbt.io/api_key/request
 *
 * Run: node scripts/bible-brain-api.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// ============================================
// CONFIGURATION - ADD YOUR API KEY HERE
// ============================================
const API_KEY = process.env.BIBLE_BRAIN_API_KEY || 'YOUR_API_KEY_HERE';
const BASE_URL = 'https://4.dbt.io/api';

// Output directory for cached data
const CACHE_DIR = 'E:\\Bible_Versions_Collection\\BIBLICAL_ART\\BibleBrain';

// ============================================
// API Helper Functions
// ============================================

function apiRequest(endpoint) {
  return new Promise((resolve, reject) => {
    const url = `${BASE_URL}${endpoint}`;
    const separator = endpoint.includes('?') ? '&' : '?';
    const fullUrl = `${url}${separator}v=4&key=${API_KEY}`;

    https.get(fullUrl, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Parse error: ${e.message}`));
        }
      });
    }).on('error', reject);
  });
}

// ============================================
// Bible Brain API Endpoints
// ============================================

/**
 * Get list of all available Bibles
 */
async function getBibles(options = {}) {
  let endpoint = '/bibles';
  const params = [];

  if (options.language) params.push(`language_code=${options.language}`);
  if (options.media) params.push(`media=${options.media}`); // audio, video, text
  if (params.length) endpoint += '?' + params.join('&');

  return apiRequest(endpoint);
}

/**
 * Get Bible details by ID
 */
async function getBible(bibleId) {
  return apiRequest(`/bibles/${bibleId}`);
}

/**
 * Get books for a Bible
 */
async function getBooks(bibleId) {
  return apiRequest(`/bibles/${bibleId}/book`);
}

/**
 * Get chapters for a book
 */
async function getChapters(bibleId, bookId) {
  return apiRequest(`/bibles/${bibleId}/book/${bookId}`);
}

/**
 * Get audio/video filesets for a Bible
 */
async function getFilesets(bibleId) {
  return apiRequest(`/bibles/${bibleId}/filesets`);
}

/**
 * Get media files for a chapter
 */
async function getMedia(filesetId, bookId, chapter) {
  return apiRequest(`/bibles/filesets/${filesetId}/${bookId}/${chapter}`);
}

/**
 * Search for Bibles with video content
 */
async function getVideoBibles() {
  return apiRequest('/bibles?media=video');
}

/**
 * Search for Bibles with audio content
 */
async function getAudioBibles() {
  return apiRequest('/bibles?media=audio');
}

/**
 * Get available languages
 */
async function getLanguages() {
  return apiRequest('/languages');
}

// ============================================
// Catalog Generation
// ============================================

async function generateCatalog() {
  console.log('=== Bible Brain Catalog Generator ===\n');

  if (API_KEY === 'YOUR_API_KEY_HERE') {
    console.log('ERROR: Please set your Bible Brain API key first!');
    console.log('Register at: https://4.dbt.io/api_key/request');
    console.log('\nThen set: BIBLE_BRAIN_API_KEY=your_key_here');
    process.exit(1);
  }

  // Ensure cache directory exists
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }

  try {
    // Get all Bibles with video
    console.log('Fetching video Bibles...');
    const videoBibles = await getVideoBibles();
    console.log(`Found ${videoBibles.data?.length || 0} video Bibles`);

    // Get all Bibles with audio
    console.log('Fetching audio Bibles...');
    const audioBibles = await getAudioBibles();
    console.log(`Found ${audioBibles.data?.length || 0} audio Bibles`);

    // Get languages
    console.log('Fetching languages...');
    const languages = await getLanguages();
    console.log(`Found ${languages.data?.length || 0} languages`);

    // Build catalog
    const catalog = {
      generatedAt: new Date().toISOString(),
      apiVersion: '4.0',
      source: 'Bible Brain (Faith Comes By Hearing)',
      license: 'Free for apps where content is free to end users',
      attribution: 'Audio/Video content provided by Faith Comes By Hearing',
      website: 'https://www.faithcomesbyhearing.com/',
      stats: {
        videoBibles: videoBibles.data?.length || 0,
        audioBibles: audioBibles.data?.length || 0,
        languages: languages.data?.length || 0,
      },
      videoBibles: videoBibles.data || [],
      audioBibles: audioBibles.data?.slice(0, 100) || [], // First 100 for size
      languages: languages.data?.slice(0, 50) || [], // First 50 for size
    };

    // Save catalog
    const catalogPath = path.join(CACHE_DIR, 'bible-brain-catalog.json');
    fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));
    console.log(`\nCatalog saved: ${catalogPath}`);

    // Summary
    console.log('\n=== Bible Brain Summary ===');
    console.log(`Video Bibles: ${catalog.stats.videoBibles}`);
    console.log(`Audio Bibles: ${catalog.stats.audioBibles}`);
    console.log(`Languages: ${catalog.stats.languages}`);

    return catalog;
  } catch (error) {
    console.error('API Error:', error.message);
    throw error;
  }
}

// ============================================
// Example Usage
// ============================================

async function exampleUsage() {
  console.log('\n=== Example API Usage ===\n');

  // Get English KJV audio
  console.log('Getting English KJV audio info...');
  const kjv = await getBible('ENGKJV');
  console.log('KJV:', JSON.stringify(kjv, null, 2).slice(0, 500) + '...');

  // Get books for KJV
  console.log('\nGetting KJV books...');
  const books = await getBooks('ENGKJV');
  console.log(`Found ${books.data?.length || 0} books`);

  // Get Genesis chapters
  if (books.data?.length > 0) {
    console.log('\nGetting Genesis chapters...');
    const genesis = await getChapters('ENGKJV', 'GEN');
    console.log('Genesis:', JSON.stringify(genesis, null, 2).slice(0, 500) + '...');
  }
}

// ============================================
// Main
// ============================================

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--catalog')) {
    await generateCatalog();
  } else if (args.includes('--example')) {
    await exampleUsage();
  } else {
    console.log('Bible Brain API Integration');
    console.log('============================');
    console.log('');
    console.log('Usage:');
    console.log('  node bible-brain-api.js --catalog    Generate full catalog');
    console.log('  node bible-brain-api.js --example    Show example API usage');
    console.log('');
    console.log('Setup:');
    console.log('  1. Register at: https://4.dbt.io/api_key/request');
    console.log('  2. Set environment variable: BIBLE_BRAIN_API_KEY=your_key');
    console.log('  3. Run: node bible-brain-api.js --catalog');
    console.log('');
    console.log('API Features:');
    console.log('  - Video Bibles (Gospel films, Jesus Film)');
    console.log('  - Audio Bibles (dramatized and non-dramatized)');
    console.log('  - Text Bibles (multiple translations)');
    console.log('  - 2000+ languages');
    console.log('');
    console.log('License: Content must be FREE to end users');
  }
}

// Export for use as module
module.exports = {
  getBibles,
  getBible,
  getBooks,
  getChapters,
  getFilesets,
  getMedia,
  getVideoBibles,
  getAudioBibles,
  getLanguages,
};

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}
