/**
 * Download Open Bible Stories - All 50 Stories
 * Downloads images, text, and metadata from unfoldingWord
 *
 * License: CC BY-SA 4.0 (Commercial OK with attribution)
 * Source: https://www.openbiblestories.org/
 *
 * Run: node scripts/download-open-bible-stories.js
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// Output directory
const OUTPUT_DIR = 'E:\\Bible_Versions_Collection\\BIBLICAL_ART\\OpenBibleStories';
const IMAGES_DIR = path.join(OUTPUT_DIR, 'images');
const TEXT_DIR = path.join(OUTPUT_DIR, 'text');

// Image resolutions available
const RESOLUTIONS = ['360px', '2160px']; // 360px for thumbnails, 2160px for full quality

// All 50 Open Bible Stories
const STORIES = [
  { num: 1, title: 'The Creation', frames: 16 },
  { num: 2, title: 'Sin Enters the World', frames: 12 },
  { num: 3, title: 'The Flood', frames: 16 },
  { num: 4, title: 'God\'s Covenant with Abraham', frames: 9 },
  { num: 5, title: 'The Son of Promise', frames: 10 },
  { num: 6, title: 'God Provides for Isaac', frames: 7 },
  { num: 7, title: 'God Blesses Jacob', frames: 10 },
  { num: 8, title: 'God Saves Joseph and His Family', frames: 15 },
  { num: 9, title: 'God Calls Moses', frames: 15 },
  { num: 10, title: 'The Ten Plagues', frames: 12 },
  { num: 11, title: 'The Passover', frames: 8 },
  { num: 12, title: 'The Exodus', frames: 14 },
  { num: 13, title: 'God\'s Covenant with Israel', frames: 15 },
  { num: 14, title: 'Wandering in the Wilderness', frames: 15 },
  { num: 15, title: 'The Promised Land', frames: 13 },
  { num: 16, title: 'The Deliverers', frames: 18 },
  { num: 17, title: 'God\'s Covenant with David', frames: 14 },
  { num: 18, title: 'The Divided Kingdom', frames: 13 },
  { num: 19, title: 'The Prophets', frames: 18 },
  { num: 20, title: 'The Exile and Return', frames: 13 },
  { num: 21, title: 'God Promises the Messiah', frames: 15 },
  { num: 22, title: 'The Birth of John', frames: 7 },
  { num: 23, title: 'The Birth of Jesus', frames: 10 },
  { num: 24, title: 'John Baptizes Jesus', frames: 9 },
  { num: 25, title: 'Satan Tempts Jesus', frames: 8 },
  { num: 26, title: 'Jesus Starts His Ministry', frames: 10 },
  { num: 27, title: 'The Story of the Good Samaritan', frames: 11 },
  { num: 28, title: 'The Rich Young Ruler', frames: 10 },
  { num: 29, title: 'The Story of the Unmerciful Servant', frames: 9 },
  { num: 30, title: 'Jesus Feeds Five Thousand', frames: 9 },
  { num: 31, title: 'Jesus Walks on Water', frames: 8 },
  { num: 32, title: 'Jesus Heals a Demon-Possessed Man', frames: 16 },
  { num: 33, title: 'The Story of the Farmer', frames: 9 },
  { num: 34, title: 'Jesus Teaches Other Stories', frames: 10 },
  { num: 35, title: 'The Story of the Compassionate Father', frames: 13 },
  { num: 36, title: 'The Transfiguration', frames: 7 },
  { num: 37, title: 'Jesus Raises Lazarus', frames: 11 },
  { num: 38, title: 'Jesus Is Betrayed', frames: 15 },
  { num: 39, title: 'Jesus Is Put on Trial', frames: 12 },
  { num: 40, title: 'Jesus Is Crucified', frames: 9 },
  { num: 41, title: 'God Raises Jesus from the Dead', frames: 8 },
  { num: 42, title: 'Jesus Returns to Heaven', frames: 11 },
  { num: 43, title: 'The Church Begins', frames: 13 },
  { num: 44, title: 'Peter and John Heal a Beggar', frames: 9 },
  { num: 45, title: 'Stephen and Philip', frames: 13 },
  { num: 46, title: 'Paul Becomes a Believer', frames: 10 },
  { num: 47, title: 'Paul and Silas in Philippi', frames: 14 },
  { num: 48, title: 'Jesus Is the Promised Messiah', frames: 14 },
  { num: 49, title: 'God\'s New Covenant', frames: 17 },
  { num: 50, title: 'Jesus Returns', frames: 17 },
];

// CDN URLs
const IMAGE_CDN = 'https://cdn.door43.org/obs/jpg';
const TEXT_API = 'https://git.door43.org/api/v1/repos/unfoldingWord/en_obs/contents';

// Create directories
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Download a file
function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(destPath)) {
      console.log(`  Skipping (exists): ${path.basename(destPath)}`);
      resolve(true);
      return;
    }

    const file = fs.createWriteStream(destPath);
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // Follow redirect
        https.get(response.headers.location, (res) => {
          res.pipe(file);
          file.on('finish', () => {
            file.close();
            resolve(true);
          });
        }).on('error', reject);
      } else if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          resolve(true);
        });
      } else {
        reject(new Error(`HTTP ${response.statusCode}`));
      }
    }).on('error', (err) => {
      fs.unlink(destPath, () => {});
      reject(err);
    });
  });
}

// Download all images for a story
async function downloadStoryImages(story, resolution) {
  const storyNum = String(story.num).padStart(2, '0');
  const storyDir = path.join(IMAGES_DIR, resolution, `story-${storyNum}`);
  ensureDir(storyDir);

  console.log(`\nStory ${story.num}: ${story.title} (${story.frames} frames)`);

  for (let frame = 1; frame <= story.frames; frame++) {
    const frameNum = String(frame).padStart(2, '0');
    const filename = `obs-en-${storyNum}-${frameNum}.jpg`;
    const url = `${IMAGE_CDN}/${resolution}/${storyNum}/${filename}`;
    const destPath = path.join(storyDir, filename);

    try {
      await downloadFile(url, destPath);
      process.stdout.write(`  Downloaded: ${filename}\r`);
    } catch (err) {
      console.log(`  Failed: ${filename} - ${err.message}`);
    }
  }
}

// Download story text (JSON format)
async function downloadStoryText(story) {
  const storyNum = String(story.num).padStart(2, '0');
  const url = `https://git.door43.org/unfoldingWord/en_obs/raw/branch/master/content/${storyNum}.md`;
  const destPath = path.join(TEXT_DIR, `story-${storyNum}.md`);

  try {
    await downloadFile(url, destPath);
    console.log(`  Text downloaded: story-${storyNum}.md`);
  } catch (err) {
    console.log(`  Text failed: ${err.message}`);
  }
}

// Generate catalog
function generateCatalog() {
  const catalog = {
    title: 'Open Bible Stories',
    description: '50 key stories of the Bible, from Creation to Revelation',
    license: 'CC BY-SA 4.0',
    attribution: 'unfoldingWord® Open Bible Stories. Images © Sweet Publishing.',
    website: 'https://www.openbiblestories.org/',
    downloadedAt: new Date().toISOString(),
    stories: STORIES.map(s => ({
      number: s.num,
      title: s.title,
      frames: s.frames,
      images: {
        thumbnail: `images/360px/story-${String(s.num).padStart(2, '0')}`,
        fullSize: `images/2160px/story-${String(s.num).padStart(2, '0')}`,
      },
      text: `text/story-${String(s.num).padStart(2, '0')}.md`,
    })),
    totalFrames: STORIES.reduce((sum, s) => sum + s.frames, 0),
  };

  const catalogPath = path.join(OUTPUT_DIR, 'catalog.json');
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));
  console.log(`\nCatalog saved: ${catalogPath}`);

  return catalog;
}

async function main() {
  console.log('=== Open Bible Stories Downloader ===\n');
  console.log(`Output: ${OUTPUT_DIR}`);
  console.log(`Stories: ${STORIES.length}`);
  console.log(`Total frames: ${STORIES.reduce((sum, s) => sum + s.frames, 0)}`);

  // Create directories
  ensureDir(OUTPUT_DIR);
  ensureDir(TEXT_DIR);
  RESOLUTIONS.forEach(res => ensureDir(path.join(IMAGES_DIR, res)));

  // Download images for each resolution
  for (const resolution of RESOLUTIONS) {
    console.log(`\n=== Downloading ${resolution} images ===`);
    for (const story of STORIES) {
      await downloadStoryImages(story, resolution);
    }
  }

  // Download text
  console.log('\n=== Downloading story text ===');
  for (const story of STORIES) {
    await downloadStoryText(story);
  }

  // Generate catalog
  const catalog = generateCatalog();

  console.log('\n=== Download Complete ===');
  console.log(`Stories: ${catalog.stories.length}`);
  console.log(`Total frames: ${catalog.totalFrames}`);
  console.log(`Output: ${OUTPUT_DIR}`);
  console.log('\nAttribution required:');
  console.log('  "unfoldingWord® Open Bible Stories"');
  console.log('  "Images © Sweet Publishing, CC BY-SA 4.0"');
}

main().catch(console.error);
