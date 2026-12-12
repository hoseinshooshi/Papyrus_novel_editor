/**
 * Optional Google Drive export. Appwrite owns Papyrus sign-in; Google Identity
 * Services is used only when the user explicitly uploads a manuscript to Drive.
 */

export interface GoogleDriveUploadResult {
  success: boolean;
  fileId?: string;
  webViewLink?: string;
  error?: string;
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (options?: { prompt?: string }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback?: (error: { type?: string; message?: string }) => void;
          }) => GoogleTokenClient;
        };
      };
    };
  }
}

let googleIdentityPromise: Promise<void> | null = null;

async function loadGoogleIdentityServices(): Promise<void> {
  if (window.google?.accounts?.oauth2) return;
  if (googleIdentityPromise) return googleIdentityPromise;

  googleIdentityPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-papyrus-google-identity]');
    const script = existing || document.createElement('script');

    const onLoad = () => {
      if (window.google?.accounts?.oauth2) resolve();
      else {
        googleIdentityPromise = null;
        reject(new Error('Google Identity Services loaded, but its OAuth client was unavailable.'));
      }
    };
    const onError = () => {
      googleIdentityPromise = null;
      reject(new Error('Could not load Google Identity Services.'));
    };

    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });
    if (!existing) {
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.dataset.papyrusGoogleIdentity = 'true';
      document.head.appendChild(script);
    }
  });

  return googleIdentityPromise;
}

export async function requestGoogleDriveAccessToken(clientId: string): Promise<string> {
  if (!clientId.trim()) {
    throw new Error('Google Drive export is not configured. Set VITE_GOOGLE_OAUTH_CLIENT_ID first.');
  }

  await loadGoogleIdentityServices();
  return new Promise((resolve, reject) => {
    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      reject(new Error('Google OAuth is unavailable in this browser.'));
      return;
    }

    const tokenClient = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/drive.file',
      callback: response => {
        if (response.error || !response.access_token) {
          reject(new Error(response.error_description || response.error || 'Google Drive authorization failed.'));
          return;
        }
        resolve(response.access_token);
      },
      error_callback: error => reject(new Error(error.message || 'Google Drive authorization was cancelled.'))
    });

    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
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
      mimeType,
      description: 'Uploaded from Papyrus Novelist Studio'
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', contentBlob);

    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: form
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Google Drive HTTP ${response.status}`);
    }

    const data = await response.json();
    return { success: true, fileId: data.id, webViewLink: data.webViewLink };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to upload to Google Drive'
    };
  }
}
