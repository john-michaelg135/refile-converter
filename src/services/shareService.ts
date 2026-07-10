import Share from 'react-native-share';
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';

/**
 * Share a PDF file using the native share sheet.
 */
export async function sharePdf(
  filePath: string,
  filename: string
): Promise<void> {
  const shareOptions = {
    title: `Share ${filename}`,
    message: `Here's the converted PDF: ${filename}`,
    url: Platform.OS === 'android' ? `file://${filePath}` : filePath,
    type: 'application/pdf',
    filename,
  };

  await Share.open(shareOptions);
}

/**
 * Share multiple PDF files.
 */
export async function shareMultiplePdfs(
  files: Array<{ filePath: string; filename: string }>
): Promise<void> {
  const urls = files.map((f) =>
    Platform.OS === 'android' ? `file://${f.filePath}` : f.filePath
  );

  await Share.open({
    title: 'Share PDFs',
    message: `Sharing ${files.length} converted PDF files`,
    urls,
    type: 'application/pdf',
  });
}

/**
 * Save PDF to the public downloads directory.
 */
export async function savePdfToDownloads(
  sourcePath: string,
  filename: string
): Promise<string> {
  const downloadsDir =
    Platform.OS === 'android'
      ? RNFS.DownloadDirectoryPath
      : RNFS.DocumentDirectoryPath;

  const destPath = `${downloadsDir}/${filename}`;

  // Check if file already exists and add suffix if needed
  let finalPath = destPath;
  let counter = 1;
  while (await RNFS.exists(finalPath)) {
    const baseName = filename.replace('.pdf', '');
    finalPath = `${downloadsDir}/${baseName} (${counter}).pdf`;
    counter++;
  }

  await RNFS.copyFile(sourcePath, finalPath);
  return finalPath;
}

/**
 * Open PDF in an external viewer app.
 */
export async function openInExternalApp(filePath: string): Promise<void> {
  const url = Platform.OS === 'android' ? `file://${filePath}` : filePath;

  await Share.open({
    url,
    type: 'application/pdf',
    showAppsToView: true,
  });
}
