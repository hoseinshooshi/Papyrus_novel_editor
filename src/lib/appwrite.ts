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
  novelsCollectionId: string;
  assetsBucketId: string;
}

type AppwriteSdk = {
  Client: new () => any;
  Account: new (client: any) => any;
  DocumentsDB: new (client: any) => any;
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
let sdkLoadPromise: Promise<AppwriteSdk> | null = null;

function readConfig(): AppwriteConfig {
  const env = import.meta.env as Record<string, string | undefined>;
  const config: AppwriteConfig = {
    endpoint: (env.VITE_APPWRITE_ENDPOINT || '').trim().replace(/\/$/, ''),
    projectId: (env.VITE_APPWRITE_PROJECT_ID || '').trim(),
    databaseId: (env.VITE_APPWRITE_DATABASE_ID || '').trim(),
    novelsCollectionId: (env.VITE_APPWRITE_NOVELS_COLLECTION_ID || '').trim(),
    assetsBucketId: (env.VITE_APPWRITE_ASSETS_BUCKET_ID || '').trim()
  };

  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(
      `Appwrite is not configured. Missing environment variables: ${missing.join(', ')}`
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
    const existing = document.querySelector<HTMLScriptElement>('script[data-papyrus-appwrite-sdk]');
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
      reject(new Error('Could not load the Appwrite Web SDK. Check your network or CDN access.'));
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
    databases: new sdk.DocumentsDB(client),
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
    permissions: [
      sdk.Permission.read(sdk.Role.user(userId)),
      sdk.Permission.update(sdk.Role.user(userId)),
      sdk.Permission.delete(sdk.Role.user(userId))
    ]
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

async function hydrateAssets(
  novel: NovelProject,
  storage: any,
  bucketId: string
): Promise<NovelProject> {
  const hydrated: NovelProject = {
    ...novel,
    customFonts: [...(novel.customFonts || [])]
  };

  if (hydrated.coverImageFileId && !hydrated.coverImage) {
    try {
      const downloadUrl = storage.getFileDownload({ bucketId, fileId: hydrated.coverImageFileId });
      const response = await fetch(downloadUrl, { credentials: 'include' });
      if (!response.ok) throw new Error(`Appwrite cover download failed: HTTP ${response.status}`);
      const blob = await response.blob();
      hydrated.coverImage = await blobToDataUrl(blob);
    } catch (error) {
      console.warn('Could not download the novel cover from Appwrite Storage:', error);
    }
  }

  hydrated.customFonts = await Promise.all(
    hydrated.customFonts.map(async font => {
      if (!font.storageFileId || font.fileData) return font;
      try {
        const downloadUrl = storage.getFileDownload({ bucketId, fileId: font.storageFileId });
        const response = await fetch(downloadUrl, { credentials: 'include' });
        if (!response.ok) throw new Error(`Appwrite font download failed: HTTP ${response.status}`);
        const blob = await response.blob();
        return { ...font, fileData: await blobToDataUrl(blob) };
      } catch (error) {
        console.warn(`Could not download custom font "${font.name}" from Appwrite Storage:`, error);
        return font;
      }
    })
  );

  hydrated.characters = await Promise.all(
    (hydrated.characters || []).map(async character => {
      if (!character.avatarFileId || character.avatarUrl) return character;
      try {
        const downloadUrl = storage.getFileDownload({ bucketId, fileId: character.avatarFileId });
        const response = await fetch(downloadUrl, { credentials: 'include' });
        if (!response.ok) throw new Error(`Appwrite avatar download failed: HTTP ${response.status}`);
        const blob = await response.blob();
        return { ...character, avatarUrl: await blobToDataUrl(blob) };
      } catch (error) {
        console.warn(`Could not download avatar for "${character.name}" from Appwrite Storage:`, error);
        return character;
      }
    })
  );

  hydrated.researchNotes = await Promise.all(
    (hydrated.researchNotes || []).map(async note => {
      if (!note.imageFileId || note.imageUrl) return note;
      try {
        const downloadUrl = storage.getFileDownload({ bucketId, fileId: note.imageFileId });
        const response = await fetch(downloadUrl, { credentials: 'include' });
        if (!response.ok) throw new Error(`Appwrite research image download failed: HTTP ${response.status}`);
        const blob = await response.blob();
        return { ...note, imageUrl: await blobToDataUrl(blob) };
      } catch (error) {
        console.warn(`Could not download image for research note "${note.title}" from Appwrite Storage:`, error);
        return note;
      }
    })
  );

  return hydrated;
}

export async function loadNovelFromAppwrite(userId: string): Promise<NovelProject | null> {
  const { config, databases, storage } = await getAppwriteServices();
  try {
    const document = await databases.getDocument({
      databaseId: config.databaseId,
      collectionId: config.novelsCollectionId,
      documentId: userId
    });

    const {
      $id: _id,
      $collectionId: _collectionId,
      $databaseId: _databaseId,
      $createdAt: _createdAt,
      $updatedAt: _updatedAt,
      $permissions: _permissions,
      ...novelData
    } = document;

    const merged = {
      ...novelData,
      customFonts: novelData.customFonts || [],
      locations: novelData.locations || [],
      timeline: novelData.timeline || [],
      lore: novelData.lore || [],
      outlineHierarchy: novelData.outlineHierarchy || [],
      researchNotes: novelData.researchNotes || []
    } as NovelProject;

    return await hydrateAssets(merged, storage, config.assetsBucketId);
  } catch (error) {
    const code = (error as { code?: number })?.code;
    if (code === 404) return null;
    throw error;
  }
}

async function performSaveNovelToAppwrite(
  novel: NovelProject,
  userId: string
): Promise<NovelProject> {
  const { config, databases, storage, sdk } = await getAppwriteServices();
  let previousDocument: any = null;

  try {
    previousDocument = await databases.getDocument({
      databaseId: config.databaseId,
      collectionId: config.novelsCollectionId,
      documentId: userId
    });
  } catch (error) {
    if ((error as { code?: number })?.code !== 404) throw error;
  }

  const localNovel: NovelProject = {
    ...novel,
    userId,
    updatedAt: new Date().toISOString(),
    customFonts: [...(novel.customFonts || [])]
  };

  if (isDataUrl(localNovel.coverImage) && !localNovel.coverImageFileId) {
    const extension = localNovel.coverImage.startsWith('data:image/png') ? 'png'
      : localNovel.coverImage.startsWith('data:image/webp') ? 'webp'
      : localNovel.coverImage.startsWith('data:image/gif') ? 'gif'
      : 'jpg';
    localNovel.coverImageFileId = await uploadDataUrl(
      storage, sdk, config.assetsBucketId, userId,
      localNovel.coverImage, `cover-${Date.now()}.${extension}`
    );
  }

  localNovel.customFonts = await Promise.all(
    localNovel.customFonts.map(async font => {
      if (!isDataUrl(font.fileData) || font.storageFileId) return font;
      const fileName = font.fileName || `${font.name || 'custom-font'}.font`;
      const storageFileId = await uploadDataUrl(
        storage, sdk, config.assetsBucketId, userId, font.fileData!, fileName
      );
      return { ...font, storageFileId };
    })
  );

  localNovel.characters = await Promise.all(
    (localNovel.characters || []).map(async character => {
      if (!isDataUrl(character.avatarUrl) || character.avatarFileId) return character;
      const avatarFileId = await uploadDataUrl(
        storage, sdk, config.assetsBucketId, userId, character.avatarUrl!,
        `avatar-${character.id || Date.now()}`
      );
      return { ...character, avatarFileId };
    })
  );

  localNovel.researchNotes = await Promise.all(
    (localNovel.researchNotes || []).map(async note => {
      if (!isDataUrl(note.imageUrl) || note.imageFileId) return note;
      const imageFileId = await uploadDataUrl(
        storage, sdk, config.assetsBucketId, userId, note.imageUrl!,
        `research-${note.id || Date.now()}`
      );
      return { ...note, imageFileId };
    })
  );

  const cloudNovel = JSON.parse(JSON.stringify(localNovel)) as Record<string, any>;
  if (isDataUrl(cloudNovel.coverImage) && cloudNovel.coverImageFileId) {
    delete cloudNovel.coverImage;
  }
  cloudNovel.customFonts = (cloudNovel.customFonts || []).map((font: Record<string, any>) => {
    if (isDataUrl(font.fileData) && font.storageFileId) {
      const { fileData: _fileData, ...metadata } = font;
      return metadata;
    }
    return font;
  });
  cloudNovel.characters = (cloudNovel.characters || []).map((character: Record<string, any>) => {
    if (isDataUrl(character.avatarUrl) && character.avatarFileId) {
      const { avatarUrl: _avatarUrl, ...metadata } = character;
      return metadata;
    }
    return character;
  });
  cloudNovel.researchNotes = (cloudNovel.researchNotes || []).map((note: Record<string, any>) => {
    if (isDataUrl(note.imageUrl) && note.imageFileId) {
      const { imageUrl: _imageUrl, ...metadata } = note;
      return metadata;
    }
    return note;
  });

  const previousIds = assetIds(previousDocument || {});
  const currentIds = assetIds(localNovel);
  const permissions = [
    sdk.Permission.read(sdk.Role.user(userId)),
    sdk.Permission.update(sdk.Role.user(userId)),
    sdk.Permission.delete(sdk.Role.user(userId))
  ];
  const payload = {
    ...cloudNovel,
    userId,
    updatedAt: localNovel.updatedAt
  };

  if (previousDocument) {
    await databases.updateDocument({
      databaseId: config.databaseId,
      collectionId: config.novelsCollectionId,
      documentId: userId,
      data: payload,
      permissions
    });
  } else {
    await databases.createDocument({
      databaseId: config.databaseId,
      collectionId: config.novelsCollectionId,
      documentId: userId,
      data: payload,
      permissions
    });
  }

  const obsoleteIds = previousIds.filter(fileId => !currentIds.includes(fileId));
  await Promise.all(obsoleteIds.map(async fileId => {
    try {
      await storage.deleteFile({ bucketId: config.assetsBucketId, fileId });
    } catch (error) {
      console.warn('Could not remove an obsolete Appwrite asset:', error);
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
  const operation = appwriteSaveQueue.then(() => performSaveNovelToAppwrite(novel, userId));
  appwriteSaveQueue = operation.then(() => undefined, () => undefined);
  return operation;
}
