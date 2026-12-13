# Papyrus — Appwrite setup

Papyrus uses Appwrite for Google sign-in, novel metadata, novel-file storage, and uploaded assets. The application uses **TablesDB** (available on the free Appwrite plan) and Appwrite Storage.

## 1. Existing Appwrite resources

The Frankfurt project and its resources are already created:

| Resource | ID |
| --- | --- |
| Project | `6b1db7980034d10e0b03` |
| Endpoint | `https://fra.cloud.appwrite.io/v1` |
| TablesDB database | `6b1dbc3e0039a98784cc` |
| TablesDB table | `novels` |
| Storage bucket | `6b1dbc690018b53ebd44` |

The `novels` table has the following columns:

- `ownerId` — required varchar(64), unique index.
- `novelFileId` — required varchar(64), Appwrite Storage file ID for the novel JSON.
- `updatedAt` — required datetime.

Row Security is enabled. The table grants authenticated users only the table-level `CREATE` permission. Individual rows grant read, update, and delete permissions only to their owner. The row ID is the Appwrite user ID.

The `Papyrus` Storage bucket has File Security enabled, encryption and antivirus enabled, a 50,000,000-byte maximum file size, and authenticated-user `CREATE` permission. Each uploaded file receives owner-only read, update, and delete permissions.

## 2. How Papyrus stores data

The complete novel is JSON and is stored as a private file in the `Papyrus` bucket. The `novels` table stores only the owner ID, novel JSON file ID, and update timestamp. This avoids putting a potentially large manuscript into a database row.

Cover images, custom fonts, character avatars, and research-note images are also stored as separate private files. The JSON file keeps their Storage file IDs. On load, Papyrus downloads the files and hydrates them for the editor and export routines.

The app writes the replacement novel JSON first, updates the owner row to point to it, and only then removes the previous novel JSON file. If the row update fails, the new JSON upload is cleaned up and the previous row remains untouched.

## 3. Appwrite web platforms

The project already has a Web platform for `localhost` and a Web platform for the Vercel Preview hostname used by the current migration PR.

Before production sign-in will work, add a Web platform for the exact production hostname in **Overview → Integrations → Platforms**. Enter the hostname only; do not include a scheme, path, or trailing slash.

## 4. Google sign-in

The app starts Google OAuth through Appwrite. The Google provider currently needs credentials before it can be enabled.

In Google Cloud Console, create or select an OAuth 2.0 **Web application** client. Configure the authorized JavaScript origins for the production Papyrus hostname and any local development origins. Add the Appwrite Google callback URL shown by the Appwrite console to the authorized redirect URIs.

In Appwrite, open **Auth → Settings → OAuth providers → Google**, enter the Google Client ID and Client Secret, and enable the provider. The client secret must remain in Appwrite and must never be added to Vercel or a `VITE_*` environment variable.

Google Drive export is a separate optional feature. If it is needed, set `VITE_GOOGLE_OAUTH_CLIENT_ID` to the same web client ID, enable the Google Drive API, and allow the `drive.file` scope in Google's OAuth consent configuration.

## 5. Environment variables

The root `.env.example` contains the verified Appwrite project, database, table, and bucket IDs. Copy it to `.env.local` for local development.

Add these variables to the Vercel project for both Preview and Production:

- `VITE_APPWRITE_ENDPOINT`
- `VITE_APPWRITE_PROJECT_ID`
- `VITE_APPWRITE_DATABASE_ID`
- `VITE_APPWRITE_NOVELS_TABLE_ID`
- `VITE_APPWRITE_ASSETS_BUCKET_ID`

Set `VITE_GOOGLE_OAUTH_CLIENT_ID` to the existing Google Web OAuth Client ID only if Google Drive export is required. After changing Vercel environment variables, redeploy the relevant environment.

Never put an Appwrite server API key in browser code or any `VITE_*` variable. The web app uses the signed-in user's Appwrite session and per-user permissions.

## 6. Local drafts and sync

Papyrus keeps an offline local copy in `localStorage`. It reads both `khabar_qalam_novel_v2` and `papyrus_novel_v3`, then writes to `papyrus_novel_v3`. A successful Appwrite sign-in loads the user's cloud novel; if no row exists, the local draft is ready to sync.

## 7. Manual smoke tests still required

- Add the production hostname as a Web platform.
- Configure Google OAuth credentials and verify the sign-in flow.
- Set the Vercel environment variables and deploy a fresh Preview.
- Sign in, create or edit a chapter, wait for the cloud sync status, refresh, and confirm the chapter remains.
- Add a cover image, a custom font, a character avatar, and a research-note image; refresh and confirm they reload.
- Sign out and confirm the local draft remains.
- Test with a second Google account and confirm it cannot read or modify the first user's row or files.
- Test DOCX, PDF, EPUB, and Kindle exports.

The Appwrite project setup can be inspected independently of Vercel. The actual browser sign-in and sync cannot be fully verified until Google credentials and the Vercel variables are configured.
