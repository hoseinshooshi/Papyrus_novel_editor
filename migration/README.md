# Firebase → Appwrite migration for Papyrus

This is a one-time, server-side migration utility. It must be run on your own computer, not in the browser or Vercel. It does not delete or modify Firebase source records.

## Why this utility is needed

Papyrus previously stored each user's novel in Firestore at `novels/{firebaseUid}`. The user document contains the full novel structure, and older uploads may be embedded as base64 values (cover image, custom fonts, character avatars, or research-note images).

Papyrus previously used Google OAuth through Firebase. Appwrite's official Firebase migration guide notes that OAuth users must authenticate again after migration. The utility therefore:
1. Reads Firebase Auth users and their emails.
2. Finds the matching account in Appwrite by email (the user must have signed in to the new Papyrus/Appwrite app once).
3. Reads that user's Firestore novel document.
4. Uploads base64 assets to Appwrite Storage.
5. Creates/updates a private Appwrite document using the new Appwrite user ID and owner-only document permissions.

No Firebase Authentication password or Google OAuth session is copied. Users re-authenticate using Google on the Appwrite-powered app.

## 1. Prepare Appwrite

Before running the script:
- Enable Google OAuth in Appwrite and deploy the Appwrite-powered Papyrus app with the required `VITE_APPWRITE_*` environment values.
- Create the DocumentsDB database and `novels` collection described in `APPWRITE_SETUP.md`.
- Enable Document Security and grant the collection Create permission to authenticated users.
- Create the `papyrus-assets` bucket with File Security enabled and authenticated Create permission.
- Create a server API key with only the required scopes: `users.read`, `databases.read`, `databases.write`, and `files.write`.

The migration script uses Appwrite's server SDK. The API key must never be copied into the web app's `.env.local` or Vercel environment variables.

## 2. Prepare Firebase read access

In Firebase Console, open Project Settings → Service Accounts. Create a Google Cloud service account and grant it:
- Firebase Viewer
- Identity Toolkit Viewer

Create a JSON key and save it locally as `migration/firebase-service-account.json`. This file is ignored by Git. Never commit or share it.

The Firebase project used by the old Papyrus client was `gen-lang-client-0593229948`; confirm that this is the intended source project before running the script.

## 3. Configure and install

From the repository root:

```bash
cd migration
cp .env.example .env
```

Edit `migration/.env` and fill in the Appwrite project, database, collection, bucket, and Firebase service-account path. Keep the Firebase project ID set to the confirmed source project.

Then install the isolated migration dependencies:

```bash
npm install
```

## 4. Run a dry run

```bash
npm run migrate -- --dry-run
```

The dry run reads both systems, matches accounts, and reports which novels can be migrated. It does not upload files or write documents.

Review the output. If users are listed as missing from Appwrite, ask those users to sign in to the new Papyrus app with the same Google email, then repeat the dry run.

## 5. Run the migration

```bash
npm run migrate
```

Run it again after other users have signed in. Existing Appwrite file references are reused when available, so reruns do not intentionally re-upload assets already associated with the existing Appwrite novel document.

The script prints counts for migrated novels, users not yet present in Appwrite, Firebase accounts without a novel document, and failed records. A non-zero failure count sets a failing process exit code.

## 6. Verify before retiring Firebase

For every migrated user, confirm:
- The Appwrite account email matches the old Firebase Auth email.
- The novel document ID equals the new Appwrite user ID.
- Chapters, outline hierarchy, characters, locations, timeline, lore, and research notes are present.
- Cover images, uploaded fonts, avatars, and research-note images are in Storage and display in Papyrus.
- Editing and reloading the novel works.
- Export to DOCX/PDF/EPUB still contains the expected assets.

Keep Firebase active and retain a backup until all users and records pass verification. Afterward, revoke the temporary service-account key and Appwrite migration API key, then retire Firebase resources separately.

## Data handling and safety

- The script only reads Firebase Auth and Firestore.
- The script writes the target Appwrite collection and Storage bucket.
- It does not delete Firebase users, Firestore documents, or Firebase project resources.
- It skips Firebase users that do not yet have a matching Appwrite account.
- It does not migrate data from Firebase Storage because the inspected Papyrus app did not use Firebase Storage; uploaded cover/font data was stored inline in the Firestore novel document.
