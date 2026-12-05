import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const BACKUPS_DIR = path.join(ROOT_DIR, 'backups');
const MANIFEST_PATH = path.join(BACKUPS_DIR, 'latest-manifest.json');
const BASELINE_TAG = 'pre-act-v-baseline';

interface BackupManifest {
  version: 1;
  createdAt: string;
  gitCommit: string;
  gitBranch: string;
  gitTag: string;
  archiveFile: string;
  checksumFile: string;
  sha256: string;
  sizeBytes: number;
  trackedFileCount: number;
}

function ensureSafeDirectory(): void {
  try {
    const existing = execFileSync(
      'git',
      ['config', '--global', '--get-all', 'safe.directory'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    )
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!existing.includes(ROOT_DIR)) {
      execFileSync('git', ['config', '--global', '--add', 'safe.directory', ROOT_DIR], {
        stdio: 'ignore',
      });
    }
  } catch {
    try {
      execFileSync('git', ['config', '--global', '--add', 'safe.directory', ROOT_DIR], {
        stdio: 'ignore',
      });
    } catch {
      // ignore if global git config is read-only; -c safe.directory still applies
    }
  }
}

function runGit(args: string[], allowFail = false): { ok: boolean; stdout: string } {
  try {
    const stdout = execFileSync('git', ['-c', `safe.directory=${ROOT_DIR}`, ...args], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    return { ok: true, stdout };
  } catch (err) {
    if (allowFail) {
      const msg =
        err && typeof err === 'object' && 'stdout' in err
          ? String((err as { stdout?: unknown }).stdout ?? '')
          : '';
      return { ok: false, stdout: msg.trim() };
    }
    throw err;
  }
}

function computeFileSha256(filePath: string): string {
  const data = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(data).digest('hex');
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (normA.length !== 64 || normB.length !== 64) return false;
  return crypto.timingSafeEqual(Buffer.from(normA, 'utf8'), Buffer.from(normB, 'utf8'));
}

function ensureGitBaseline(commitMessage?: string): {
  commit: string;
  branch: string;
  trackedFiles: string[];
} {
  ensureSafeDirectory();
  const inRepo = runGit(['rev-parse', '--is-inside-work-tree'], true);
  if (!inRepo.ok) {
    console.log('Initializing local Git repository...');
    runGit(['init']);
  }

  const hasName = runGit(['config', 'user.name'], true);
  if (!hasName.ok || !hasName.stdout) {
    runGit(['config', 'user.name', 'Dot Ascension Backup']);
  }
  const hasEmail = runGit(['config', 'user.email'], true);
  if (!hasEmail.ok || !hasEmail.stdout) {
    runGit(['config', 'user.email', 'backup@dot-ascension.local']);
  }

  runGit(['add', '-A']);
  const status = runGit(['status', '--porcelain']).stdout;
  const hasHead = runGit(['rev-parse', '--verify', 'HEAD'], true).ok;

  if (!hasHead || status.length > 0) {
    const msg =
      commitMessage ||
      `chore(backup): pre-Act-V baseline snapshot (${new Date().toISOString()})`;
    runGit(['commit', '-m', msg]);
    console.log(`Committed baseline snapshot: ${msg}`);
  } else {
    console.log('Working tree already clean; reusing current HEAD commit.');
  }

  const commit = runGit(['rev-parse', 'HEAD']).stdout;
  const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']).stdout || 'main';
  runGit(['tag', '-f', BASELINE_TAG, commit]);

  const rawFiles = execFileSync(
    'git',
    ['-c', `safe.directory=${ROOT_DIR}`, 'ls-files', '-z'],
    { cwd: ROOT_DIR },
  );
  const trackedFiles = rawFiles
    .toString('utf8')
    .split('\0')
    .filter((f) => f.length > 0 && fs.existsSync(path.join(ROOT_DIR, f)));

  return { commit, branch, trackedFiles };
}

function createBackup(): void {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  const msgArgIdx = process.argv.indexOf('--message');
  const customMessage =
    msgArgIdx >= 0 && process.argv[msgArgIdx + 1]
      ? process.argv[msgArgIdx + 1]
      : undefined;

  const { commit, branch, trackedFiles } = ensureGitBaseline(customMessage);
  if (trackedFiles.length === 0) {
    throw new Error('No tracked files found to archive.');
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const archiveFile = `dot-ascension-baseline-${stamp}.tar.gz`;
  const checksumFile = `${archiveFile}.sha256`;
  const archivePath = path.join(BACKUPS_DIR, archiveFile);
  const checksumPath = path.join(BACKUPS_DIR, checksumFile);

  const fileListPath = path.join(BACKUPS_DIR, `.filelist-${stamp}.tmp`);
  try {
    fs.writeFileSync(fileListPath, trackedFiles.join('\n') + '\n', 'utf8');
    execFileSync(
      'tar',
      ['-czf', archivePath, '-T', fileListPath],
      { cwd: ROOT_DIR, stdio: 'inherit' },
    );
  } finally {
    if (fs.existsSync(fileListPath)) {
      fs.unlinkSync(fileListPath);
    }
  }

  const sha256 = computeFileSha256(archivePath);
  const sizeBytes = fs.statSync(archivePath).size;
  fs.writeFileSync(checksumPath, `${sha256}  ${archiveFile}\n`, 'utf8');

  const manifest: BackupManifest = {
    version: 1,
    createdAt: new Date().toISOString(),
    gitCommit: commit,
    gitBranch: branch,
    gitTag: BASELINE_TAG,
    archiveFile,
    checksumFile,
    sha256,
    sizeBytes,
    trackedFileCount: trackedFiles.length,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log('\nBackup created successfully:');
  console.log(`  Git tag:    ${BASELINE_TAG} (${commit.slice(0, 12)})`);
  console.log(`  Archive:    backups/${archiveFile} (${(sizeBytes / 1024).toFixed(1)} KB, ${trackedFiles.length} files)`);
  console.log(`  SHA-256:    ${sha256}`);
  console.log(`  Manifest:   backups/latest-manifest.json`);
}

function readAndVerifyManifest(): BackupManifest {
  ensureSafeDirectory();
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error('No backup manifest found at backups/latest-manifest.json. Run "npm run backup:create" first.');
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as BackupManifest;
  const archivePath = path.join(BACKUPS_DIR, manifest.archiveFile);
  const checksumPath = path.join(BACKUPS_DIR, manifest.checksumFile);

  if (!fs.existsSync(archivePath)) {
    throw new Error(`Backup archive missing: backups/${manifest.archiveFile}`);
  }
  if (!fs.existsSync(checksumPath)) {
    throw new Error(`Checksum file missing: backups/${manifest.checksumFile}`);
  }

  const actualSha = computeFileSha256(archivePath);
  const recordedLine = fs.readFileSync(checksumPath, 'utf8').trim();
  const recordedSha = recordedLine.split(/\s+/)[0] || '';

  if (!timingSafeHexEqual(actualSha, manifest.sha256)) {
    throw new Error(
      `SHA-256 mismatch vs manifest!\n  Expected: ${manifest.sha256}\n  Actual:   ${actualSha}`,
    );
  }
  if (!timingSafeHexEqual(actualSha, recordedSha)) {
    throw new Error(
      `SHA-256 mismatch vs .sha256 file!\n  Expected: ${recordedSha}\n  Actual:   ${actualSha}`,
    );
  }

  // Verify archive structure can be read cleanly by tar
  execFileSync('tar', ['-tzf', archivePath], {
    cwd: ROOT_DIR,
    stdio: ['ignore', 'ignore', 'pipe'],
  });

  const tagCheck = runGit(['rev-parse', '--verify', manifest.gitTag], true);
  if (!tagCheck.ok) {
    throw new Error(`Git baseline tag "${manifest.gitTag}" not found.`);
  }

  return manifest;
}

function verifyBackup(): void {
  const manifest = readAndVerifyManifest();
  const dirty = runGit(['status', '--porcelain']).stdout;
  console.log('Backup verification passed:');
  console.log(`  Archive:    backups/${manifest.archiveFile}`);
  console.log(`  SHA-256:    ${manifest.sha256} (VERIFIED)`);
  console.log(`  Git tag:    ${manifest.gitTag} -> ${manifest.gitCommit.slice(0, 12)}`);
  console.log(`  Worktree:   ${dirty ? 'MODIFIED (uncommitted changes present)' : 'CLEAN'}`);
}

function restoreBackup(): void {
  const args = new Set(process.argv.slice(3));
  const useArchive = args.has('--from-archive');
  const dryRunDirIdx = process.argv.indexOf('--dry-run-dir');
  const dryRunDir =
    dryRunDirIdx >= 0 && process.argv[dryRunDirIdx + 1]
      ? path.resolve(ROOT_DIR, process.argv[dryRunDirIdx + 1])
      : null;

  const manifest = readAndVerifyManifest();
  const archivePath = path.join(BACKUPS_DIR, manifest.archiveFile);
  console.log(`Verified backup SHA-256: ${manifest.sha256}`);

  if (dryRunDir) {
    fs.mkdirSync(dryRunDir, { recursive: true });
    execFileSync('tar', ['-xzf', archivePath, '-C', dryRunDir], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
    console.log(`Dry-run archive extraction succeeded into ${dryRunDir}`);
    return;
  }

  const dirty = runGit(['status', '--porcelain']).stdout;
  if (dirty.length > 0 && !args.has('--no-stash')) {
    const stashLabel = `pre-rollback-safety-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    console.log(`Saving uncommitted changes to Git stash (${stashLabel}) before rollback...`);
    runGit(['stash', 'push', '-u', '-m', stashLabel]);
  }

  if (useArchive) {
    console.log(`Restoring workspace directly from verified archive backups/${manifest.archiveFile}...`);
    execFileSync('tar', ['-xzf', archivePath, '-C', ROOT_DIR], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
    runGit(['checkout', '--', '.']);
  } else {
    console.log(`Rolling back workspace to Git baseline tag "${manifest.gitTag}" (${manifest.gitCommit.slice(0, 12)})...`);
    runGit(['reset', '--hard', manifest.gitTag]);
    runGit(['clean', '-fd', '--exclude=backups']);
  }

  console.log('Rollback complete. Workspace restored to pre-Act-V baseline.');
}

const command = process.argv[2];
try {
  if (command === 'create') {
    createBackup();
  } else if (command === 'verify') {
    verifyBackup();
  } else if (command === 'restore') {
    restoreBackup();
  } else {
    console.error('Usage: tsx scripts/backup.ts <create|verify|restore> [--from-archive] [--no-stash] [--dry-run-dir <dir>]');
    process.exit(1);
  }
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
