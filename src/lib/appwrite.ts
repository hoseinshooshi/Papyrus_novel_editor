import type { NovelProject } from '../types/novel';

export interface AppwriteUser {
  $id: string;
  name?: string;
  email?: string;
}

interface AppwriteConfig {
  endpoint: string;
  projectId: string;
  databaseId: string;
  novelsTableId: string;
  assetsBucketId: string;
}

type AppwriteSdk = {
  Client: new () => any;
  Account: new (client: any) => any;
  TablesDB: new (client: any) => any;
  Storage: new (client: any) => any;
  ID: { unique: () => string };
  Permission: {
    read: (role: string) => string;
    update: (role: string) => string;
    delete: (role: string) => string;
  };
  Role: { user: (id: string) => string };
  OAuthProvider: { Google: string };
};

declare global {
  interface Window {
    Appwrite?: AppwriteSdk;
  }
}

const APPWRITE_SDK_URL = 'https://sdk.appwrite.io/web/30.1.0/sdk.min.js';
const MAX_NOVEL_FILE_BYTES = 50_000_000;
let sdkLoadPromise: Promise<AppwriteSdk> | null = null;

function readConfig(): AppwriteConfig {
  const env = import.meta.env as Record<string, string | undefined>;
  const config: AppwriteConfig = {
    endpoint: (env.VITE_APPWRITE_ENDPOINT || '').trim().replace(/\/$/, ''),
    projectId: (env.VITE_APPWRITE_PROJECT_ID || '').trim(),
    databaseId: (env.VITE_APPWRITE_DATABASE_ID || '').trim(),
    novelsTableId: (
      env.VITE_APPWRITE_NOVELS_TABLE_ID ||
      env.VITE_APPWRITE_NOVELS_COLLECTION_ID ||
      ''
    ).trim(),
    assetsBucketId: (env.VITE_APPWRITE_ASSETS_BUCKET_ID || '').trim()
  };

  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(
      'Appwrite is not configured. Missing values: ' + missing.join(', ')
    );
  }

  return config;
}

export function isAppwriteConfigured(): boolean {
  try {
    readConfig();
    return true;
  } catch {
    return false;
  }
}

async function loadSdk(): Promise<AppwriteSdk> {
  if (window.Appwrite) return window.Appwrite;
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise<AppwriteSdk>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-papyrus-appwrite-sdk]'
    );
    const script = existing || document.createElement('script');

    const onLoad = () => {
      if (window.Appwrite) {
        resolve(window.Appwrite);
      } else {
        sdkLoadPromise = null;
        reject(new Error('Appwrite Web SDK loaded, but the Appwrite global was not found.'));
      }
    };
    const onError = () => {
      sdkLoadPromise = null;
      reject(new Error('Could not load the Appwrite Web SDK. Check network or CDN access.'));
    };

    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });

    if (!existing) {
      script.src = APPWRITE_SDK_URL;
      script.async = true;
      script.dataset.papyrusAppwriteSdk = 'true';
      document.head.appendChild(script);
    }
  });

  return sdkLoadPromise;
}

export async function getAppwriteServices() {
  const config = readConfig();
  const sdk = await loadSdk();
  const client = new sdk.Client()
    .setEndpoint(config.endpoint)
    .setProject(config.projectId);

  return {
    config,
    account: new sdk.Account(client),
    tablesDB: new sdk.TablesDB(client),
    storage: new sdk.Storage(client),
    sdk
  };
}

export async function startGoogleSignIn(): Promise<void> {
  const { account, sdk } = await getAppwriteServices();
  const redirect = window.location.origin + window.location.pathname;
  await account.createOAuth2Session({
    provider: sdk.OAuthProvider.Google,
    success: redirect,
    failure: redirect + '?auth=failed'
  });
}

export async function signOutFromAppwrite(): Promise<void> {
  const { account } = await getAppwriteServices();
  await account.deleteSession({ sessionId: 'current' });
}

function isDataUrl(value?: string): boolean {
  return typeof value === 'string' && value.startsWith('data:');
}

function dataUrlToFile(dataUrl: string, fileName: string): File {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex < 0) throw new Error('Invalid data URL for uploaded asset.');

  const metadata = dataUrl.slice(5, commaIndex);
  const payload = dataUrl.slice(commaIndex + 1);
  const mimeType = metadata.split(';')[0] || 'application/octet-stream';
  const isBase64 = metadata.includes(';base64');
  const bytes = isBase64
    ? Uint8Array.from(atob(payload), character => character.charCodeAt(0))
    : new TextEncoder().encode(decodeURIComponent(payload));

  return new File([bytes], fileName, { type: mimeType });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('Could not read downloaded asset.'));
    reader.readAsDataURL(blob);
  });
}

function safeFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'asset';
}

function ownerFilePermissions(sdk: AppwriteSdk, userId: string): string[] {
  const owner = sdk.Role.user(userId);
  return [
    sdk.Permission.read(owner),
    sdk.Permission.update(owner),
    sdk.Permission.delete(owner)
  ];
}

async function downloadStorageBlob(
  storage: any,
  bucketId: string,
  fileId: string
): Promise<Blob> {
  const downloadUrl = storage.getFileDownload({ bucketId, fileId });
  const response = await fetch(downloadUrl, { credentials: 'include' });
  if (!response.ok) {
    throw new Error('Appwrite Storage download failed: HTTP ' + response.status);
  }
  return response.blob();
}

async function uploadBlob(
  storage: any,
  sdk: AppwriteSdk,
  bucketId: string,
  userId: string,
  blob: Blob,
  fileName: string
): Promise<string> {
  const file = new File([blob], safeFileName(fileName), {
    type: blob.type || 'application/octet-stream'
  });
  const result = await storage.createFile({
    bucketId,
    fileId: sdk.ID.unique(),
    file,
    permissions: ownerFilePermissions(sdk, userId)
  });
  return result.$id as string;
}

async function uploadDataUrl(
  storage: any,
  sdk: AppwriteSdk,
  bucketId: string,
  userId: string,
  dataUrl: string,
  fileName: string
): Promise<string> {
  const file = dataUrlToFile(dataUrl, safeFileName(fileName));
  const result = await storage.createFile({
    bucketId,
    fileId: sdk.ID.unique(),
    file,
    permissions: ownerFilePermissions(sdk, userId)
  });
  return result.$id as string;
}

function assetIds(novel: Partial<NovelProject>): string[] {
  return [
    novel.coverImageFileId,
    ...(novel.customFonts || []).map(font => font.storageFileId),
    ...(novel.characters || []).map(character => character.avatarFileId),
    ...(novel.researchNotes || []).map(note => note.imageFileId)
  ].filter((value): value is string => Boolean(value));
}

function stripInlineAssets(novel: NovelProject): NovelProject {
  const cloudNovel = JSON.parse(JSON.stringify(novel)) as NovelProject;

  if (isDataUrl(cloudNovel.coverImage) && cloudNovel.coverImageFileId) {
    delete cloudNovel.coverImage;
  }

  cloudNovel.customFonts = (cloudNovel.customFonts || []).map(font => {
    if (isDataUrl(font.fileData) && font.storageFileId) {
      const { fileData: _fileData, ...metadata } = font;
      return metadata;
    }
    return font;
  });

  cloudNovel.characters = (cloudNovel.characters || []).map(character => {
    if (isDataUrl(character.avatarUrl) && character.avatarFileId) {
      const { avatarUrl: _avatarUrl, ...metadata } = character;
      return metadata;
    }
    return character;
  });

  cloudNovel.researchNotes = (cloudNovel.researchNotes || []).map(note => {
    if (isDataUrl(note.imageUrl) && note.imageFileId) {
      const { imageUrl: _imageUrl, ...metadata } = note;
      return metadata;
    }
    return note;
  });

  return cloudNovel;
}

async function hydrateAssets(
  novel: NovelProject,
  storage: any,
  bucketId: string
): Promise<NovelProject> {
  const hydrated: NovelProject = {
    ...novel,
    customFonts: [...(novel.customFonts || [])],
    characters: [...(novel.characters || [])],
    researchNotes: [...(novel.researchNotes || [])],
    locations: [...(novel.locations || [])],
    timeline: [...(novel.timeline || [])],
    lore: [...(novel.lore || [])],
    outlineHierarchy: [...(novel.outlineHierarchy || [])]
  };

  if (hydrated.coverImageFileId && !hydrated.coverImage) {
    try {
      hydrated.coverImage = await blobToDataUrl(
        await downloadStorageBlob(storage, bucketId, hydrated.coverImageFileId)
      );
    } catch (error) {
      console.warn('Could not download the novel cover from Appwrite Storage:', error);
    }
  }

  hydrated.customFonts = await Promise.all(
    hydrated.customFonts.map(async font => {
      if (!font.storageFileId || font.fileData) return font;
      try {
        const blob = await downloadStorageBlob(storage, bucketId, font.storageFileId);
        return { ...font, fileData: await blobToDataUrl(blob) };
      } catch (error) {
        console.warn('Could not download custom font "' + font.name + '":', error);
        return font;
      }
    })
  );

  hydrated.characters = await Promise.all(
    hydrated.characters.map(async character => {
      if (!character.avatarFileId || character.avatarUrl) return character;
      try {
        const blob = await downloadStorageBlob(storage, bucketId, character.avatarFileId);
        return { ...character, avatarUrl: await blobToDataUrl(blob) };
      } catch (error) {
        console.warn('Could not download avatar for "' + character.name + '":', error);
        return character;
      }
    })
  );

  hydrated.researchNotes = await Promise.all(
    hydrated.researchNotes.map(async note => {
      if (!note.imageFileId || note.imageUrl) return note;
      try {
        const blob = await downloadStorageBlob(storage, bucketId, note.imageFileId);
        return { ...note, imageUrl: await blobToDataUrl(blob) };
      } catch (error) {
        console.warn('Could not download image for research note "' + note.title + '":', error);
        return note;
      }
    })
  );

  return hydrated;
}

async function loadNovelFile(
  storage: any,
  bucketId: string,
  fileId: string
): Promise<NovelProject> {
  const blob = await downloadStorageBlob(storage, bucketId, fileId);
  const json = await blob.text();
  const parsed = JSON.parse(json) as NovelProject;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.chapters)) {
    throw new Error('The saved Papyrus novel file is invalid or incomplete.');
  }
  return parsed;
}

export async function loadNovelFromAppwrite(userId: string): Promise<NovelProject | null> {
  const { config, tablesDB, storage } = await getAppwriteServices();

  let row: any;
  try {
    row = await tablesDB.getRow({
      databaseId: config.databaseId,
      tableId: config.novelsTableId,
      rowId: userId
    });
  } catch (error) {
    if ((error as { code?: number })?.code === 404) return null;
    throw error;
  }

  if (row.ownerId !== userId) {
    throw new Error('The Appwrite novel row owner does not match the signed-in user.');
  }
  if (!row.novelFileId) {
    throw new Error('The Appwrite novel row has no novelFileId.');
  }

  const cloudNovel = await loadNovelFile(storage, config.assetsBucketId, row.novelFileId);
  return hydrateAssets(cloudNovel, storage, config.assetsBucketId);
}

async function performSaveNovelToAppwrite(
  novel: NovelProject,
  userId: string
): Promise<NovelProject> {
  const { config, tablesDB, storage, sdk } = await getAppwriteServices();

  let previousRow: any = null;
  try {
    previousRow = await tablesDB.getRow({
      databaseId: config.databaseId,
      tableId: config.novelsTableId,
      rowId: userId
    });
  } catch (error) {
    if ((error as { code?: number })?.code !== 404) throw error;
  }

  let previousNovel: NovelProject | null = null;
  if (previousRow?.novelFileId) {
    try {
      previousNovel = await loadNovelFile(
        storage,
        config.assetsBucketId,
        previousRow.novelFileId
      );
    } catch (error) {
      console.warn('Could not read the previous Papyrus file for asset cleanup:', error);
    }
  }

  const localNovel: NovelProject = {
    ...novel,
    userId,
    updatedAt: new Date().toISOString(),
    customFonts: [...(novel.customFonts || [])],
    characters: [...(novel.characters || [])],
    researchNotes: [...(novel.researchNotes || [])]
  };

  if (isDataUrl(localNovel.coverImage) && !localNovel.coverImageFileId) {
    const extension = localNovel.coverImage.startsWith('data:image/png') ? 'png'
      : localNovel.coverImage.startsWith('data:image/webp') ? 'webp'
      : localNovel.coverImage.startsWith('data:image/gif') ? 'gif'
      : 'jpg';
    localNovel.coverImageFileId = await uploadDataUrl(
      storage, sdk, config.assetsBucketId, userId,
      localNovel.coverImage, 'cover-' + Date.now() + '.' + extension
    );
  }

  localNovel.customFonts = await Promise.all(
    localNovel.customFonts.map(async font => {
      if (!isDataUrl(font.fileData) || font.storageFileId) return font;
      const fileName = font.fileName || (font.name || 'custom-font') + '.font';
      const storageFileId = await uploadDataUrl(
        storage, sdk, config.assetsBucketId, userId, font.fileData!, fileName
      );
      return { ...font, storageFileId };
    })
  );

  localNovel.characters = await Promise.all(
    localNovel.characters.map(async character => {
      if (!isDataUrl(character.avatarUrl) || character.avatarFileId) return character;
      const avatarFileId = await uploadDataUrl(
        storage, sdk, config.assetsBucketId, userId, character.avatarUrl!,
        'avatar-' + (character.id || String(Date.now()))
      );
      return { ...character, avatarFileId };
    })
  );

  localNovel.researchNotes = await Promise.all(
    localNovel.researchNotes.map(async note => {
      if (!isDataUrl(note.imageUrl) || note.imageFileId) return note;
      const imageFileId = await uploadDataUrl(
        storage, sdk, config.assetsBucketId, userId, note.imageUrl!,
        'research-' + (note.id || String(Date.now()))
      );
      return { ...note, imageFileId };
    })
  );

  const cloudNovel = stripInlineAssets(localNovel);
  const novelBlob = new Blob([JSON.stringify(cloudNovel)], {
    type: 'application/json'
  });
  if (novelBlob.size > MAX_NOVEL_FILE_BYTES) {
    throw new Error(
      'This novel file is larger than the Papyrus Storage limit of 50 MB. Reduce embedded content before syncing.'
    );
  }

  const newNovelFileId = await uploadBlob(
    storage,
    sdk,
    config.assetsBucketId,
    userId,
    novelBlob,
    'papyrus-novel-' + userId + '-' + Date.now() + '.json'
  );

  const rowData = {
    ownerId: userId,
    novelFileId: newNovelFileId,
    updatedAt: localNovel.updatedAt
  };
  const rowPermissions = ownerFilePermissions(sdk, userId);

  try {
    if (previousRow) {
      await tablesDB.updateRow({
        databaseId: config.databaseId,
        tableId: config.novelsTableId,
        rowId: userId,
        data: rowData,
        permissions: rowPermissions
      });
    } else {
      await tablesDB.createRow({
        databaseId: config.databaseId,
        tableId: config.novelsTableId,
        rowId: userId,
        data: rowData,
        permissions: rowPermissions
      });
    }
  } catch (error) {
    try {
      await storage.deleteFile({
        bucketId: config.assetsBucketId,
        fileId: newNovelFileId
      });
    } catch (cleanupError) {
      console.warn('Could not clean up an incomplete novel upload:', cleanupError);
    }
    throw error;
  }

  // Delete old files only after the row points to the new, successfully uploaded novel.
  const obsoleteIds = previousNovel
    ? assetIds(previousNovel).filter(fileId => !assetIds(localNovel).includes(fileId))
    : [];
  const filesToDelete = [
    ...(previousRow?.novelFileId && previousRow.novelFileId !== newNovelFileId
      ? [previousRow.novelFileId]
      : []),
    ...obsoleteIds
  ];

  await Promise.all(filesToDelete.map(async fileId => {
    try {
      await storage.deleteFile({ bucketId: config.assetsBucketId, fileId });
    } catch (error) {
      console.warn('Could not remove an obsolete Papyrus asset:', error);
    }
  }));

  return localNovel;
}

let appwriteSaveQueue: Promise<void> = Promise.resolve();

/**
 * Serialize cloud saves in this browser session so a slow earlier request
 * cannot finish after and overwrite a newer novel revision.
 */
export function saveNovelToAppwrite(
  novel: NovelProject,
  userId: string
): Promise<NovelProject> {
  const operation = appwriteSaveQueue.then(() =>
    performSaveNovelToAppwrite(novel, userId)
  );
  appwriteSaveQueue = operation.then(() => undefined, () => undefined);
  return operation;
}
