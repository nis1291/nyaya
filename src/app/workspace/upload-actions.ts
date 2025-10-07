
'use server';

import { uploadFileToGemini, uploadMultipleFilesToGemini, type UploadedFileInfo } from '@/ai/file-upload';

export interface FileUploadResult {
  success: boolean;
  file?: UploadedFileInfo;
  error?: string;
}

export interface MultiFileUploadResult {
  success: boolean;
  files?: UploadedFileInfo[];
  error?: string;
}

export async function handleFileUpload(formData: FormData): Promise<FileUploadResult> {
  try {
    const file = formData.get('file') as File;
    
    if (!file) {
      return {
        success: false,
        error: 'No file provided',
      };
    }
    
    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Upload to Gemini
    const uploadedFile = await uploadFileToGemini(buffer, file.name, file.type);
    
    return {
      success: true,
      file: uploadedFile,
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

export async function handleMultipleFileUpload(formData: FormData): Promise<MultiFileUploadResult> {
  try {
    const files = formData.getAll('files') as File[];
    
    if (!files || files.length === 0) {
      return {
        success: false,
        error: 'No files provided',
      };
    }
    
    // Convert files to buffers
    const fileData = await Promise.all(
      files.map(async (file) => ({
        buffer: Buffer.from(await file.arrayBuffer()),
        fileName: file.name,
        mimeType: file.type,
      }))
    );
    
    // Upload to Gemini
    const uploadedFiles = await uploadMultipleFilesToGemini(fileData);
    
    return {
      success: true,
      files: uploadedFiles,
    };
  } catch (error) {
    console.error('Error uploading files:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
