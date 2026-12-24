import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

function parseSemver(raw) {
  const cleaned = String(raw || '').trim().replace(/^v/i, '');
  const match = cleaned.match(SEMVER_RE);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] || '',
    raw: `${Number(match[1])}.${Number(match[2])}.${Number(match[3])}`,
    full: cleaned,
  };
}

function compareCore(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function collectGitTagVersions() {
  try {
    const out = execSync('git tag --list "v*"', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return out
      .split(/\r?\n/)
      .map((line) => parseSemver(line))
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function collectGitHubReleaseVersions(repo, token) {
  if (!repo || !token) return [];
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'hr-technology-version-bumper',
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data
      .map((rel) => parseSemver(rel?.tag_name || rel?.name))
      .filter(Boolean);
  } catch {
    return [];
  }
}

function appendOutput(key, value) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (outputPath) {
    fs.appendFileSync(outputPath, `${key}=${value}\n`, 'utf8');
  }
}

function appendSummary(markdown) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    fs.appendFileSync(summaryPath, `${markdown}\n`, 'utf8');
  }
}

async function main() {
  const rootDir = process.cwd();
  const electronPkgPath = path.join(rootDir, 'electron', 'package.json');
  const rootPkgPath = path.join(rootDir, 'package.json');

  const electronPkg = readJson(electronPkgPath);
  const currentElectronVer = parseSemver(electronPkg.version) || {
    major: 1,
    minor: 0,
    patch: 0,
    prerelease: '',
    raw: '1.0.0',
    full: '1.0.0',
  };

  const githubRef = process.env.GITHUB_REF || '';
  const githubRepo = process.env.GITHUB_REPOSITORY || '';
  const [owner = '', repo = ''] = githubRepo.split('/');
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
  const bumpType = (process.env.VERSION_BUMP || 'patch').trim().toLowerCase();
  const customInput = (process.env.CUSTOM_VERSION || '').trim();
  const dryRun = process.env.DRY_RUN === '1';

  let nextVersion = '';

  if (githubRef.startsWith('refs/tags/v')) {
    const tagRaw = githubRef.slice('refs/tags/v'.length);
    const parsedTag = parseSemver(tagRaw);
    if (!parsedTag) {
      throw new Error(`Invalid release tag version: "${githubRef}". Expected format like v1.0.1`);
    }
    nextVersion = parsedTag.full;
  } else if (customInput) {
    const parsedCustom = parseSemver(customInput);
    if (!parsedCustom) {
      throw new Error(`Invalid custom_version: "${customInput}". Expected format like 1.2.3`);
    }
    nextVersion = parsedCustom.full;
  } else {
    const tagVersions = collectGitTagVersions();
    const releaseVersions = await collectGitHubReleaseVersions(githubRepo, token);
    const allVersions = [currentElectronVer, ...tagVersions, ...releaseVersions];
    const usedCoreVersions = new Set(allVersions.map((v) => v.raw));

    allVersions.sort(compareCore);
    const highest = allVersions[allVersions.length - 1];

    let major = highest.major;
    let minor = highest.minor;
    let patch = highest.patch;

    if (bumpType === 'major') {
      major += 1;
      minor = 0;
      patch = 0;
    } else if (bumpType === 'minor') {
      minor += 1;
      patch = 0;
    } else {
      patch += 1;
    }

    let candidate = `${major}.${minor}.${patch}`;
    while (usedCoreVersions.has(candidate)) {
      patch += 1;
      candidate = `${major}.${minor}.${patch}`;
    }
    nextVersion = candidate;
  }

  const nextTag = `v${nextVersion}`;

  if (!dryRun) {
    electronPkg.version = nextVersion;
    writeJson(electronPkgPath, electronPkg);

    if (fs.existsSync(rootPkgPath)) {
      const rootPkg = readJson(rootPkgPath);
      rootPkg.version = nextVersion;
      writeJson(rootPkgPath, rootPkg);
    }
  }

  appendOutput('version', nextVersion);
  appendOutput('tag', nextTag);
  appendOutput('owner', owner);
  appendOutput('repo', repo);

  appendSummary(
    [
      '### Windows EXE Release Version',
      `- **Previous version:** \`v${currentElectronVer.full}\``,
      `- **New release version:** \`${nextTag}\``,
      `- **Installer file:** \`HR Technology-Setup-${nextVersion}.exe\``,
    ].join('\n')
  );

  console.log(`Release version set: ${currentElectronVer.full} -> ${nextVersion} (tag: ${nextTag})`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
