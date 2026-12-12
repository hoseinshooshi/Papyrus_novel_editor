# Papyrus — Appwrite setup

Papyrus now uses Appwrite for sign-in, novel documents, and uploaded assets. Firebase is no longer imported by the web app. The standalone migration utility is in `migration/`.

## 1. Create the Appwrite project

Create an Appwrite Cloud project in the Frankfurt region. Its endpoint should look like:

```text
https://fra.cloud.appwrite.io/v1
```

In **Overview → Integrations → Platforms**, add:
- A Web platform for `localhost` during development.
- A Web platform for the exact production hostname used by Papyrus.

Do not enter a URL path in the platform hostname field.

## 2. Configure Google sign-in

In **Auth → Settings → OAuth providers**, enable Google and add the Google OAuth Client ID and Client Secret from Google Cloud Console.

Use the redirect/callback URL shown by Appwrite in the Google Cloud OAuth client configuration. Also configure the authorized JavaScript origins for your local and production app domains.

Appwrite handles Papyrus sign-in. Google Drive export uses a separate, user-triggered Google Identity Services token request and needs the same Google OAuth Client ID in `VITE_GOOGLE_OAUTH_CLIENT_ID`. Enable the Google Drive API and allow the `drive.file` scope in the Google OAuth consent configuration.

## 3. Create the novel database collection

Create a DocumentsDB database (not TablesDB) and a collection for novel documents.

Recommended IDs:
- Database ID: `papyrus`
- Collection ID: `novels`

The collection must have:
- **Document Security enabled**.
- **Create permission** granted to `Role.users()`.
- Do not grant collection-wide read, update, or delete access. The app writes individual document permissions for the owning Appwrite user.

Papyrus stores one novel document per Appwrite user, with the document ID set to that user's Appwrite ID. The document body keeps the existing novel structure (chapters, characters, outlines, timeline, research notes, and settings), so the editor does not need a destructive schema rewrite.

When using the migration utility, put the actual database and collection IDs in the migration environment file. If you choose a different ID, use that exact ID.

## 4. Create the Storage bucket

Create a bucket with ID `papyrus-assets`.

Set:
- **File Security enabled**.
- **Create permission** granted to `Role.users()`.
- Do not grant broad bucket-level read access. Papyrus grants read/update/delete permissions to the owner on each uploaded file.

The app moves base64 cover art, uploaded fonts, character avatars, and research-note images to this bucket. It keeps file IDs in the novel document and downloads the assets for the editor and export routines when a novel is loaded.

## 5. Configure the web app

Copy the root `.env.example` to `.env.local` and fill in:

```dotenv
VITE_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=YOUR_APPWRITE_PROJECT_ID
VITE_APPWRITE_DATABASE_ID=YOUR_DATABASE_ID
VITE_APPWRITE_NOVELS_COLLECTION_ID=YOUR_NOVELS_COLLECTION_ID
VITE_APPWRITE_ASSETS_BUCKET_ID=YOUR_BUCKET_ID
VITE_GOOGLE_OAUTH_CLIENT_ID=YOUR_GOOGLE_OAUTH_CLIENT_ID
```

Add the same `VITE_APPWRITE_*` values to the Vercel project environment variables for Preview and Production. Add the Google client ID only if Google Drive export is needed.

**Never put an Appwrite server API key in a `VITE_*` variable or in browser code.** The app uses user sessions and file/document permissions. The one-time migration script uses a server API key from a local, ignored `.env` file.

The Appwrite Web SDK is loaded from the official, version-pinned Appwrite CDN at runtime. No Appwrite secret is bundled into the application.

## 6. Migrate existing Firebase accounts and novels

Read [migration/README.md](migration/README.md) and run the migration utility. The current Firebase data model is `novels/{firebaseUid}`, with the novel stored as a single top-level document.

The Appwrite Firebase migration guide states that OAuth users must re-authenticate and that only top-level Firestore documents are migrated automatically. Papyrus uses Google OAuth, so the included migration utility instead matches Firebase users to Appwrite users by email, rewrites the document ID to the new Appwrite user ID, and uploads embedded base64 assets to Appwrite Storage.

Every existing user must sign in to the new Appwrite-powered Papyrus once before running the migration utility. Users who have not signed in yet are reported as skipped; run the utility again after they have signed in.

Do not delete the Firebase project or revoke its service account access until the migrated records and exported files have been verified in Appwrite.

## 7. Smoke-test checklist

- [ ] App loads with no Appwrite session and local drafts remain accessible.
- [ ] Google sign-in returns to Papyrus and displays the account.
- [ ] Existing novel loads from the Appwrite collection.
- [ ] Editing a chapter syncs after the debounce interval.
- [ ] A new cover is uploaded to Storage and remains visible after refresh.
- [ ] A custom font remains usable after refresh and in exports.
- [ ] Character avatars and research-note images remain visible after refresh.
- [ ] Sign-out removes the Appwrite session without deleting the local draft.
- [ ] A second user cannot read or modify the first user's novel or files.
- [ ] Google Drive export works after the separate consent step, if enabled.

## Important implementation detail

Papyrus still stores a local offline copy in `localStorage`. It reads both the older `khabar_qalam_novel_v2` key and the current `papyrus_novel_v3` key, then writes to `papyrus_novel_v3`. Appwrite becomes the cloud source after a successful sign-in and sync.
