/**
 * Uploads a novel backup or manuscript directly to Google Drive
 * Uses client-side Google Drive API v3 with the user's OAuth access token.
 */

export interface GoogleDriveUploadResult {
  success: boolean;
  fileId?: string;
  webViewLink?: string;
  error?: string;
}

export async function uploadToGoogleDrive(
  accessToken: string,
  fileName: string,
  mimeType: string,
  contentBlob: Blob
): Promise<GoogleDriveUploadResult> {
  try {
    const metadata = {
      name: fileName,
      mimeType: mimeType,
      description: 'Uploaded from Khabar & Qalam Novelist Studio'
    };

    const form = new FormData();
    form.append(
      'metadata',
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    form.append('file', contentBlob);

    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`
        },
        body: form
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Google Drive HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      fileId: data.id,
      webViewLink: data.webViewLink
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Failed to upload to Google Drive'
    };
  }
}
