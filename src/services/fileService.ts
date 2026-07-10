import { pick } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { Platform } from 'react-native';
import type { FileInfo } from '@/types';

const MIME_TYPES = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pdf: 'application/pdf',
  html: 'text/html',
};

type FileType = 'docx' | 'pdf' | 'html';

/**
 * Opens the device file picker filtered by file type.
 */
export async function pickDocument(fileType: FileType = 'docx'): Promise<FileInfo> {
  const mimeType = MIME_TYPES[fileType];

  const [result] = await pick({
    type: [mimeType],
    allowMultiSelection: false,
  });

  if (!result) {
    throw new Error('No file selected');
  }

  let size = result.size || 0;
  try {
    const stat = await RNFS.stat(result.uri);
    size = Number(stat.size) || size;
  } catch {
    // Use size from picker
  }

  return {
    name: result.name ?? `unknown.${fileType}`,
    path: result.uri,
    size,
    uri: result.uri,
    type: result.type ?? mimeType,
  };
}

/**
 * Opens the device file picker for multiple files of a given type.
 */
export async function pickMultipleDocuments(fileType: FileType = 'docx'): Promise<FileInfo[]> {
  const mimeType = MIME_TYPES[fileType];

  const results = await pick({
    type: [mimeType],
    allowMultiSelection: true,
  });

  if (!results || results.length === 0) {
    throw new Error('No files selected');
  }

  const files: FileInfo[] = await Promise.all(
    results.map(async (result) => {
      let size = result.size || 0;
      try {
        const stat = await RNFS.stat(result.uri);
        size = Number(stat.size) || size;
      } catch {
        // Use the size from picker if stat fails
      }
      return {
        name: result.name ?? `unknown.${fileType}`,
        path: result.uri,
        size,
        uri: result.uri,
        type: result.type ?? mimeType,
      };
    })
  );

  return files;
}

/**
 * Reads a file as base64 string.
 */
export async function readFileAsBase64(filePath: string): Promise<string> {
  return RNFS.readFile(filePath, 'base64');
}

/**
 * Reads a file as UTF-8 string.
 */
export async function readFileAsText(filePath: string): Promise<string> {
  return RNFS.readFile(filePath, 'utf8');
}

/**
 * Writes text content to a file.
 */
export async function writeTextFile(filePath: string, content: string): Promise<void> {
  await RNFS.writeFile(filePath, content, 'utf8');
}

/**
 * Gets the app's document directory path for storing converted files.
 */
export function getOutputDir(subfolder: string = 'converted_pdfs'): string {
  return `${RNFS.DocumentDirectoryPath}/${subfolder}`;
}

export function getPdfOutputDir(): string {
  return getOutputDir('converted_pdfs');
}

export function getHtmlOutputDir(): string {
  return getOutputDir('converted_html');
}

export function getDocxOutputDir(): string {
  return getOutputDir('converted_docx');
}

/**
 * Ensures a directory exists.
 */
export async function ensureDir(dir: string): Promise<void> {
  const exists = await RNFS.exists(dir);
  if (!exists) {
    await RNFS.mkdir(dir);
  }
}

export async function ensureOutputDir(): Promise<void> {
  await ensureDir(getPdfOutputDir());
}

/**
 * Generates a unique filename for a converted file.
 */
export function generateOutputFilename(originalName: string, targetExt: string): string {
  const baseName = originalName.replace(/\.[^/.]+$/, '');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `${baseName}_${timestamp}.${targetExt}`;
}

export function generatePdfFilename(originalName: string): string {
  return generateOutputFilename(originalName, 'pdf');
}

/**
 * Gets the full output path for a file.
 */
export function getOutputPath(originalName: string, targetExt: string): string {
  const dirMap: Record<string, string> = {
    pdf: getPdfOutputDir(),
    html: getHtmlOutputDir(),
    docx: getDocxOutputDir(),
  };
  const dir = dirMap[targetExt] || getPdfOutputDir();
  return `${dir}/${generateOutputFilename(originalName, targetExt)}`;
}

export function getPdfOutputPath(originalName: string): string {
  return `${getPdfOutputDir()}/${generatePdfFilename(originalName)}`;
}

/**
 * Gets the public downloads directory.
 */
export function getDownloadsDir(): string {
  if (Platform.OS === 'android') {
    return RNFS.DownloadDirectoryPath;
  }
  return RNFS.DocumentDirectoryPath;
}

/**
 * Copies a file to the public downloads folder.
 */
export async function saveToDownloads(sourcePath: string, filename: string): Promise<string> {
  const destPath = `${getDownloadsDir()}/${filename}`;
  await RNFS.copyFile(sourcePath, destPath);
  return destPath;
}

/**
 * Deletes a file if it exists.
 */
export async function deleteFile(filePath: string): Promise<void> {
  const exists = await RNFS.exists(filePath);
  if (exists) {
    await RNFS.unlink(filePath);
  }
}

/**
 * Gets file size in a human-readable format.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Checks available disk space (Android only).
 */
export async function getAvailableSpace(): Promise<number> {
  if (Platform.OS === 'android') {
    const info = await RNFS.getFSInfo();
    return info.freeSpace;
  }
  return Infinity;
}
