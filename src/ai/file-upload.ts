
'use server';

import { GoogleAIFileManager } from '@google/generative-ai/server';

const fileManager = new GoogleAIFileManager(process.env.GOOGLE_API_KEY!);

export interface UploadedFileInfo {
  uri: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  displayName: string;
}

/**
 * Uploads a file to Gemini File API
 * Files are stored for 48 hours and can be up to 50MB
 */
export async function uploadFileToGemini(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<UploadedFileInfo> {
  try {
    // Create a temporary file path
    const fs = await import('fs/promises');
    const path = await import('path');
    const os = await import('os');
    
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `upload-${Date.now()}-${fileName}`);
    
    // Write buffer to temp file
    await fs.writeFile(tempFilePath, fileBuffer);
    
    // Upload to Gemini File API
    const uploadResult = await fileManager.uploadFile(tempFilePath, {
      mimeType,
      displayName: fileName,
    });
    
    // Clean up temp file
    await fs.unlink(tempFilePath);
    
    return {
      uri: uploadResult.file.uri,
      name: uploadResult.file.name,
      mimeType: uploadResult.file.mimeType,
      sizeBytes: parseInt(uploadResult.file.sizeBytes),
      displayName: uploadResult.file.displayName,
    };
  } catch (error) {
    console.error('Error uploading file to Gemini:', error);
    throw new Error(`Failed to upload file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Upload multiple files to Gemini File API
 */
export async function uploadMultipleFilesToGemini(
  files: Array<{ buffer: Buffer; fileName: string; mimeType: string }>
): Promise<UploadedFileInfo[]> {
  const uploadPromises = files.map(({ buffer, fileName, mimeType }) =>
    uploadFileToGemini(buffer, fileName, mimeType)
  );
  
  return Promise.all(uploadPromises);
}

/**
 * Get file information from Gemini File API
 */
export async function getFileInfo(fileName: string): Promise<UploadedFileInfo> {
  try {
    const file = await fileManager.getFile(fileName);
    return {
      uri: file.uri,
      name: file.name,
      mimeType: file.mimeType,
      sizeBytes: parseInt(file.sizeBytes),
      displayName: file.displayName,
    };
  } catch (error) {
    console.error('Error getting file info:', error);
    throw new Error(`Failed to get file info: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
