import { NextResponse } from 'next/server';
import { readdirSync, statSync, existsSync, statfsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execSync } from 'node:child_process';

// Dossier physique contenant tous les fichiers uploadés
const MEDIA_ROOT = 'C:/i4u/NGSA/MEDIAS';

// Lecteur disque à interroger pour la capacité totale
const DISK_DRIVE = 'C:';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

// Catégorisation par extension
function getCategory(ext: string): string {
  const e = ext.toLowerCase();
  if (['.pdf'].includes(e)) return 'PDF';
  if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.tiff', '.heic'].includes(e)) return 'Images';
  if (['.mp4', '.avi', '.mov', '.mkv', '.webm'].includes(e)) return 'Vidéos';
  if (['.doc', '.docx', '.odt', '.rtf'].includes(e)) return 'Documents';
  if (['.xls', '.xlsx', '.ods', '.csv'].includes(e)) return 'Tableurs';
  if (['.ppt', '.pptx', '.odp'].includes(e)) return 'Présentations';
  if (['.zip', '.rar', '.7z', '.tar', '.gz'].includes(e)) return 'Archives';
  if (['.txt', '.md', '.log', '.json', '.xml', '.yaml', '.yml'].includes(e)) return 'Texte';
  return 'Autres';
}

// Scan récursif du dossier — retourne { totalBytes, byCategory }
function scanDirectory(dir: string): { totalBytes: number; byCategory: Record<string, number> } {
  const byCategory: Record<string, number> = {};
  let totalBytes = 0;

  function walk(current: string) {
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const fullPath = join(current, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        try {
          const size = statSync(fullPath).size;
          const cat = getCategory(extname(entry.name));
          byCategory[cat] = (byCategory[cat] ?? 0) + size;
          totalBytes += size;
        } catch {
          // fichier inaccessible, on ignore
        }
      }
    }
  }

  walk(dir);
  return { totalBytes, byCategory };
}

// Capacité totale du disque via statfs (Node 19+) ou wmic (fallback Windows)
function getDiskCapacity(drive: string): { totalBytes: number; freeBytes: number } | null {
  // Méthode 1 : statfs
  try {
    const stats = statfsSync(drive + '/');
    return {
      totalBytes: stats.blocks * stats.bsize,
      freeBytes: stats.bfree * stats.bsize,
    };
  } catch { /* ignore */ }

  // Méthode 2 : wmic (Windows)
  if (process.platform === 'win32') {
    try {
      const out = execSync(
        `wmic logicaldisk where "DeviceID='${drive}'" get Size,FreeSpace /format:csv`,
        { encoding: 'utf8', timeout: 5000 }
      );
      const lines = out.trim().split('\n').filter(l => l.trim() && !l.startsWith('Node'));
      if (!lines.length) return null;
      const parts = lines[0].trim().split(',');
      const freeBytes = parseInt(parts[1], 10);
      const totalBytes = parseInt(parts[2], 10);
      if (!isNaN(freeBytes) && !isNaN(totalBytes)) return { totalBytes, freeBytes };
    } catch { /* ignore */ }
  }

  return null;
}

export async function GET() {
  try {
    // 1. Vérifier que le dossier existe
    if (!existsSync(MEDIA_ROOT)) {
      return NextResponse.json(
        { error: `Dossier introuvable : ${MEDIA_ROOT}` },
        { status: 404 }
      );
    }

    // 2. Scanner le dossier physique
    const { totalBytes: usedBytes, byCategory } = scanDirectory(MEDIA_ROOT);

    // 3. Capacité totale du disque
    const disk = getDiskCapacity(DISK_DRIVE);
    const diskTotalBytes = disk?.totalBytes ?? 0;
    const diskFreeBytes = disk?.freeBytes ?? 0;

    // 4. Pourcentage d'utilisation du dossier par rapport au disque total
    const usagePercent = diskTotalBytes > 0
      ? Math.min(Math.round((usedBytes / diskTotalBytes) * 100 * 100) / 100, 100)
      : 0;

    // 5. Ventilation par catégorie avec pourcentages
    const byTypeFormatted = Object.entries(byCategory)
      .sort((a, b) => b[1] - a[1])
      .map(([name, bytes]) => ({
        name,
        bytes,
        formatted: formatBytes(bytes),
        percent: usedBytes > 0 ? Math.round((bytes / usedBytes) * 100) : 0,
      }));

    return NextResponse.json({
      mediaRoot: MEDIA_ROOT,
      usedBytes,
      usedFormatted: formatBytes(usedBytes),
      diskTotalBytes,
      diskFreeBytes,
      totalFormatted: diskTotalBytes > 0 ? formatBytes(diskTotalBytes) : '—',
      freeFormatted: diskFreeBytes > 0 ? formatBytes(diskFreeBytes) : '—',
      usagePercent,
      byType: byTypeFormatted,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Erreur lors du scan du dossier', detail: String(error) },
      { status: 500 }
    );
  }
}
