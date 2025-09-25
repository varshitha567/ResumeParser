/**
 * Utility functions for file upload and content extraction
 */

export interface FileUploadResponse {
  success: boolean;
  content?: string;
  error?: string;
}

/**
 * Uploads a file and extracts content using the external API
 * @param file - The file to upload
 * @returns Promise with extracted content or error
 */
export async function uploadFileAndExtractContent(file: File): Promise<FileUploadResponse> {
  try {
    // Create FormData to upload the file
    const formData = new FormData();
    formData.append('file', file);

    // First, upload the file to get the file path
    const uploadResponse = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!uploadResponse.ok) {
      const error = await uploadResponse.json();
      throw new Error(error.error || 'Failed to upload file');
    }

    const uploadResult = await uploadResponse.json();
    const filePath = uploadResult.filePath;

    // Now extract content using the external API
    const extractResponse = await fetch('http://127.0.0.1:8000/extract', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        file_path: filePath,
      }),
    });

    if (!extractResponse.ok) {
      throw new Error('Failed to extract content from file');
    }

    const extractResult = await extractResponse.json();
    
    return {
      success: true,
      content: extractResult.content || extractResult,
    };
  } catch (error) {
    console.error('File upload and extraction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Validates file type and size
 * @param file - The file to validate
 * @returns Validation result with error message if invalid
 */
export function validateFile(file: File): { isValid: boolean; error?: string } {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'text/plain',
  ];

  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: 'Only PDF, DOCX, DOC, and TXT files are allowed',
    };
  }

  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: 'File size must be less than 10MB',
    };
  }

  return { isValid: true };
}
