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
    console.log('Uploading file to /api/upload');
    const uploadResponse = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    console.log('Upload response status:', uploadResponse.status);

    if (!uploadResponse.ok) {
      let errorMessage = 'Failed to upload file';
      try {
        const error = await uploadResponse.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Upload failed with status ${uploadResponse.status}`;
      }
      throw new Error(errorMessage);
    }

    const uploadResult = await uploadResponse.json();
    const filePath = uploadResult.filePath;

    console.log('Upload result:', uploadResult);
    console.log('File path to send to external API:', filePath);

    // Validate upload result
    if (!filePath) {
      throw new Error('No file path returned from upload');
    }

    // Try to extract content using the external API with timeout
    try {
      console.log('Calling external API with file path:', filePath);
      
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const extractResponse = await fetch('http://127.0.0.1:8000/extract', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          file_path: filePath,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log('External API response status:', extractResponse.status);

      if (!extractResponse.ok) {
        throw new Error(`External API error: ${extractResponse.status} ${extractResponse.statusText}`);
      }

      const extractResult = await extractResponse.json();
      console.log('External API response:', extractResult);
      
      // Handle different response formats
      let content = '';
      if (typeof extractResult === 'string') {
        content = extractResult;
      } else if (extractResult.content) {
        content = extractResult.content;
      } else if (extractResult.extracted_content) {
        content = extractResult.extracted_content;
      } else {
        content = JSON.stringify(extractResult);
      }
      
      return {
        success: true,
        content: content,
      };
    } catch (extractError) {
      console.warn('External API not available, using fallback:', extractError);
      
      // Check if it's a timeout error
      if (extractError instanceof Error && extractError.name === 'AbortError') {
        console.warn('External API timeout, using fallback');
      }
      
      // Fallback: return success with a message that external API is not available
      return {
        success: true,
        content: `File uploaded successfully but content extraction service is not available. File: ${uploadResult.originalName} (${(uploadResult.size / 1024 / 1024).toFixed(2)} MB)`,
      };
    }
  } catch (error) {
    console.error('File upload error:', error);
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
