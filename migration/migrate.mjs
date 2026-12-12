import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import {
  Client,
  DocumentsDB,
  ID,
  Permission,
  Query,
  Role,
  Storage,
  Users
} from 'node-appwrite';
import { InputFile } from 'node-appwrite/file';

const required = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_SERVICE_ACCOUNT_PATH',
  'APPWRITE_ENDPOINT',
  'APPWRITE_PROJECT_ID',
  'APPWRITE_API_KEY',
  'APPWRITE_DATABASE_ID',
  'APPWRITE_NOVELS_COLLECTION_ID',
  'APPWRITE_ASSETS_BUCKET_ID'
];
const missing = required.filter(key => !process.env[key]?.trim());
if (missing.length) {
  console.error(`Missing migration environment values: ${missing.join(', ')}`);
  process.exit(1);
}

const dryRun = process.argv.includes('--dry-run');
const serviceAccountPath = resolve(process.cwd(), process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

const firebaseApp = initializeApp({
  credential: cert(serviceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID
}, 'papyrus-firebase-migration');

const appwriteClient = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT)
  .setProject(process.env.APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const firebaseAuth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);
const users = new Users(appwriteClient);
const databases = new DocumentsDB(appwriteClient);
const storage = new Storage(appwriteClient);

function toDataUrlParts(value) {
  if (typeof value !== 'string' || !value.startsWith('data:')) return null;
  const comma = value.indexOf(',');
  if (comma < 0) throw new Error('Invalid data URL encountered during asset migration.');
  const metadata = value.slice(5, comma);
  const payload = value.slice(comma + 1);
  const mimeType = metadata.split(';')[0] || 'application/octet-stream';
  const base64 = metadata.includes(';base64');
  const buffer = base64
    ? Buffer.from(payload, 'base64')
    : Buffer.from(decodeURIComponent(payload), 'utf8');
  return { mimeType, buffer };
}

function extensionForMime(mimeType) {
  const known = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'font/ttf': 'ttf',
    'font/otf': 'otf',
    'font/woff': 'woff',
    'font/woff2': 'woff2',
    'application/font-sfnt': 'ttf',
    'application/octet-stream': 'bin'
  };
  return known[mimeType] || 'bin';
}

function safeName(value) {
  return String(value || 'asset').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100) || 'asset';
}

async function uploadDataUrl(userId, dataUrl, preferredName) {
  const parsed = toDataUrlParts(dataUrl);
  if (!parsed) return null;
  const extension = extensionForMime(parsed.mimeType);
  const base = safeName(preferredName).replace(/\.[^.]+$/, '');
  const fileName = `${base}.${extension}`;

  if (dryRun) {
    return `DRY_RUN_${fileName}`;
  }

  const file = await storage.createFile({
    bucketId: process.env.APPWRITE_ASSETS_BUCKET_ID,
    fileId: ID.unique(),
    file: InputFile.fromBuffer(parsed.buffer, fileName),
    permissions: [
      Permission.read(Role.user(userId)),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId))
    ]
  });
  return file.$id;
}

async function getExistingDocument(userId) {
  try {
    return await databases.getDocument({
      databaseId: process.env.APPWRITE_DATABASE_ID,
      collectionId: process.env.APPWRITE_NOVELS_COLLECTION_ID,
      documentId: userId
    });
  } catch (error) {
    if (error?.code === 404) return null;
    throw error;
  }
}

async function listAppwriteUsersByEmail() {
  const byEmail = new Map();
  let offset = 0;
  while (true) {
    const page = await users.list({
      queries: [Query.limit(100), Query.offset(offset)]
    });
    for (const user of page.users || []) {
      if (user.email) byEmail.set(user.email.trim().toLowerCase(), user);
    }
    const count = page.users?.length || 0;
    if (count < 100 || offset + count >= page.total) break;
    offset += count;
  }
  return byEmail;
}

async function migrateNovel(firebaseUser, appwriteUser, sourceData) {
  const existing = await getExistingDocument(appwriteUser.$id);
  const novel = JSON.parse(JSON.stringify(sourceData));
  const existingFonts = new Map(
    (existing?.customFonts || [])
      .filter(font => font?.fontFamily && font?.storageFileId)
      .map(font => [font.fontFamily, font.storageFileId])
  );
  const existingCharacters = new Map(
    (existing?.characters || [])
      .filter(character => character?.id && character?.avatarFileId)
      .map(character => [character.id, character.avatarFileId])
  );
  const existingNotes = new Map(
    (existing?.researchNotes || [])
      .filter(note => note?.id && note?.imageFileId)
      .map(note => [note.id, note.imageFileId])
  );

  if (novel.coverImage && toDataUrlParts(novel.coverImage)) {
    novel.coverImageFileId = novel.coverImageFileId || existing?.coverImageFileId ||
      await uploadDataUrl(appwriteUser.$id, novel.coverImage, `papyrus-cover-${firebaseUser.uid}`);
    delete novel.coverImage;
  }

  novel.customFonts = await Promise.all((novel.customFonts || []).map(async font => {
    if (font.fileData && toDataUrlParts(font.fileData)) {
      font.storageFileId = font.storageFileId || existingFonts.get(font.fontFamily) ||
        await uploadDataUrl(appwriteUser.$id, font.fileData, font.fileName || font.name || 'custom-font');
      delete font.fileData;
    }
    return font;
  }));

  novel.characters = await Promise.all((novel.characters || []).map(async character => {
    if (character.avatarUrl && toDataUrlParts(character.avatarUrl)) {
      character.avatarFileId = character.avatarFileId || existingCharacters.get(character.id) ||
        await uploadDataUrl(appwriteUser.$id, character.avatarUrl, `avatar-${character.id}`);
      delete character.avatarUrl;
    }
    return character;
  }));

  novel.researchNotes = await Promise.all((novel.researchNotes || []).map(async note => {
    if (note.imageUrl && toDataUrlParts(note.imageUrl)) {
      note.imageFileId = note.imageFileId || existingNotes.get(note.id) ||
        await uploadDataUrl(appwriteUser.$id, note.imageUrl, `research-${note.id}`);
      delete note.imageUrl;
    }
    return note;
  }));

  novel.userId = appwriteUser.$id;
  novel.updatedAt = new Date().toISOString();

  if (dryRun) return 'dry-run';

  const permissions = [
    Permission.read(Role.user(appwriteUser.$id)),
    Permission.update(Role.user(appwriteUser.$id)),
    Permission.delete(Role.user(appwriteUser.$id))
  ];
  const payload = {
    databaseId: process.env.APPWRITE_DATABASE_ID,
    collectionId: process.env.APPWRITE_NOVELS_COLLECTION_ID,
    documentId: appwriteUser.$id,
    data: novel,
    permissions
  };

  if (existing) {
    await databases.updateDocument(payload);
  } else {
    await databases.createDocument(payload);
  }
  return 'migrated';
}

async function main() {
  console.log(dryRun ? 'Starting Papyrus migration (DRY RUN)...' : 'Starting Papyrus migration...');
  const appwriteUsers = await listAppwriteUsersByEmail();
  console.log(`Found ${appwriteUsers.size} Appwrite user accounts.`);

  let nextPageToken;
  let migrated = 0;
  let missingAppwriteAccount = 0;
  let missingNovel = 0;
  let failed = 0;

  do {
    const page = await firebaseAuth.listUsers(1000, nextPageToken);
    for (const firebaseUser of page.users) {
      if (!firebaseUser.email) {
        missingAppwriteAccount++;
        continue;
      }

      const appwriteUser = appwriteUsers.get(firebaseUser.email.trim().toLowerCase());
      if (!appwriteUser) {
        missingAppwriteAccount++;
        console.warn(`SKIP ${firebaseUser.email}: this user has not signed in to Papyrus/Appwrite yet.`);
        continue;
      }

      try {
        const snapshot = await firestore.collection('novels').doc(firebaseUser.uid).get();
        if (!snapshot.exists) {
          missingNovel++;
          continue;
        }

        await migrateNovel(firebaseUser, appwriteUser, snapshot.data());
        migrated++;
        console.log(`${dryRun ? 'CHECK' : 'MIGRATED'} ${firebaseUser.email}`);
      } catch (error) {
        failed++;
        console.error(`FAILED ${firebaseUser.email}: ${error?.message || error}`);
      }
    }
    nextPageToken = page.pageToken;
  } while (nextPageToken);

  console.log('\nMigration report');
  console.log(`Migrated/checked novels: ${migrated}`);
  console.log(`Firebase users without an Appwrite account: ${missingAppwriteAccount}`);
  console.log(`Users without a Firestore novels document: ${missingNovel}`);
  console.log(`Failed records: ${failed}`);
  console.log(dryRun
    ? 'No data was written. Remove --dry-run to perform the migration.'
    : 'Firebase source data was not deleted. Verify the Appwrite copies before retiring Firebase.');

  if (failed > 0) process.exitCode = 1;
}

main().catch(error => {
  console.error('Migration stopped:', error);
  process.exitCode = 1;
});
