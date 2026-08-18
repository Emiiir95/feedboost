# GoogleCloudStorage - Reusable Infrastructure Module

Module autonome et réutilisable pour gérer l'upload, le téléchargement et la suppression de fichiers sur Google Cloud Storage.

## ✅ Caractéristiques

- **Aucune dépendance projet** : Module standalone, copier-coller dans n'importe quel projet
- **Multi-bucket natif** : Gère plusieurs buckets simultanément via une seule instance
- **Sans configuration** : Pas de variables d'environnement ni de configuration au constructeur
- **Flexible** : Bucket spécifié par opération, pas globalement

## 📦 Installation

```bash
npm install @google-cloud/storage uuid
```

## 🚀 Usage Standalone

### Instanciation Simple

```typescript
import { GoogleCloudStorage } from './googleCloudStorage';

// ✅ Aucune configuration requise
const storage = new GoogleCloudStorage();
```

### Upload Basique

```typescript
const imageBuffer = Buffer.from(/* ... */);

const result = await storage.uploadImage({
  bucket: 'my-bucket-name',
  buffer: imageBuffer,
  extension: 'jpg',
  mimeType: 'image/jpeg',
  folder: 'uploads/photos', // Optionnel
});

console.log(result.url); // https://storage.googleapis.com/my-bucket-name/uploads/photos/[uuid].jpg
console.log(result.filename); // [uuid].jpg
console.log(result.size); // Taille en bytes
```

### Download

```typescript
const result = await storage.downloadImage({
  bucket: 'my-bucket-name',
  filename: 'photo.jpg',
  folder: 'uploads/photos', // Optionnel
});

console.log(result.buffer); // Buffer du fichier
```

### Delete

```typescript
await storage.deleteImage({
  bucket: 'my-bucket-name',
  filename: 'photo.jpg',
  folder: 'uploads/photos', // Optionnel
});
```

## 🏢 Multi-Bucket Usage

### Une Instance, Plusieurs Buckets

```typescript
const storage = new GoogleCloudStorage();

// Upload vers bucket AHI
const ahiResult = await storage.uploadImage({
  bucket: 'ahi-campaigns-bucket',
  buffer: campaignImage,
  extension: 'jpg',
  mimeType: 'image/jpeg',
  folder: 'campaigns',
});

// Upload vers bucket ISRA (même instance)
const israResult = await storage.uploadImage({
  bucket: 'isra-travels-bucket',
  buffer: travelPhoto,
  extension: 'jpg',
  mimeType: 'image/jpeg',
  folder: 'photos',
});
```

### Service avec Multi-Buckets

```typescript
export class MediaService {
  private storage: GoogleCloudStorage;

  constructor() {
    this.storage = new GoogleCloudStorage();
  }

  async uploadCampaignImage(buffer: Buffer): Promise<string> {
    const result = await this.storage.uploadImage({
      bucket: process.env.AHI_BUCKET || 'ahi-bucket',
      buffer,
      extension: 'jpg',
      mimeType: 'image/jpeg',
      folder: 'campaigns',
    });
    return result.url;
  }

  async uploadTravelPhoto(buffer: Buffer): Promise<string> {
    const result = await this.storage.uploadImage({
      bucket: process.env.ISRA_BUCKET || 'isra-bucket',
      buffer,
      extension: 'jpg',
      mimeType: 'image/jpeg',
      folder: 'travels',
    });
    return result.url;
  }

  async uploadDocument(buffer: Buffer, bucketType: 'ahi' | 'isra'): Promise<string> {
    const bucketMap = {
      ahi: 'ahi-documents-bucket',
      isra: 'isra-documents-bucket',
    };

    const result = await this.storage.uploadImage({
      bucket: bucketMap[bucketType],
      buffer,
      extension: 'pdf',
      mimeType: 'application/pdf',
      folder: 'documents',
    });

    return result.url;
  }
}
```

## 🔧 Intégration avec DI (InversifyJS)

### Sans Factory (Recommandé)

```typescript
import { Container } from 'inversify';
import { GoogleCloudStorage } from './googleCloudStorage';
import { GoogleCloudStorageInterface } from './googleCloudStorage.interface';

const TYPES = {
  GoogleCloudStorage: Symbol.for('GoogleCloudStorage'),
};

const container = new Container();

container
  .bind<GoogleCloudStorageInterface>(TYPES.GoogleCloudStorage)
  .to(GoogleCloudStorage)
  .inSingletonScope();
```

### Usage avec Injection

```typescript
import { inject, injectable } from 'inversify';

@injectable()
export class PictureService {
  constructor(
    @inject(TYPES.GoogleCloudStorage)
    private storage: GoogleCloudStorageInterface,
  ) {}

  async uploadProfilePicture(buffer: Buffer, userId: string): Promise<string> {
    const result = await this.storage.uploadImage({
      bucket: 'user-profiles-bucket',
      buffer,
      extension: 'jpg',
      mimeType: 'image/jpeg',
      folder: `users/${userId}`,
    });

    return result.url;
  }
}
```

## 🧪 Testing

### Test Standalone

```typescript
import { GoogleCloudStorage } from './googleCloudStorage';

describe('My Service', () => {
  it('should upload files', async () => {
    // ✅ Instanciation directe sans mock de DI
    const storage = new GoogleCloudStorage();

    const result = await storage.uploadImage({
      bucket: 'test-bucket',
      buffer: Buffer.from('test'),
      extension: 'jpg',
      mimeType: 'image/jpeg',
    });

    expect(result.url).toBeDefined();
  });
});
```

### Test avec Mock

```typescript
vi.mock('@google-cloud/storage', () => ({
  Storage: vi.fn().mockImplementation(() => ({
    bucket: vi.fn().mockReturnValue({
      file: vi.fn().mockReturnValue({
        save: vi.fn().mockResolvedValue(undefined),
        download: vi.fn().mockResolvedValue([Buffer.from('data')]),
        delete: vi.fn().mockResolvedValue(undefined),
      }),
    }),
  })),
}));
```

## 📋 Interface

```typescript
export interface UploadImageOptions {
  buffer: Buffer; // Contenu du fichier
  extension: string; // Extension (jpg, png, pdf, etc.)
  mimeType: string; // Type MIME (image/jpeg, application/pdf, etc.)
  folder?: string; // Dossier optionnel dans le bucket
  bucket: string; // Nom du bucket GCS
}

export interface UploadImageResultInterface {
  url: string; // URL publique du fichier
  filename: string; // Nom du fichier généré (UUID)
  size: number; // Taille en bytes
}

export interface DownloadImageOptions {
  filename: string; // Nom du fichier
  folder?: string; // Dossier optionnel
  bucket: string; // Nom du bucket
}

export interface DownloadImageResultInterface {
  buffer: Buffer; // Contenu du fichier
}

export interface DeleteImageOptions {
  filename: string; // Nom du fichier à supprimer
  folder?: string; // Dossier optionnel
  bucket: string; // Nom du bucket
}
```

## 🔐 Authentification Google Cloud

Ce module utilise l'authentification par défaut de Google Cloud SDK. Plusieurs options :

### 1. Variables d'Environnement (Recommandé pour Production)

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account-key.json"
```

### 2. Application Default Credentials (Développement Local)

```bash
gcloud auth application-default login
```

### 3. Service Account dans le Code (Non Recommandé)

```typescript
import { Storage } from '@google-cloud/storage';

const storage = new Storage({
  keyFilename: '/path/to/service-account-key.json',
});
```

## 🌍 Réutilisation dans Autre Projet

### Copier les Fichiers

```bash
cp -r infrastructure/googleCloudStorage /path/to/new-project/
```

### Installer les Dépendances

```bash
npm install @google-cloud/storage uuid
npm install -D @types/uuid
```

### Utiliser

```typescript
import { GoogleCloudStorage } from './googleCloudStorage/googleCloudStorage';

const storage = new GoogleCloudStorage();

await storage.uploadImage({
  bucket: 'my-new-project-bucket',
  buffer: myBuffer,
  extension: 'jpg',
  mimeType: 'image/jpeg',
});
```

**Aucune modification nécessaire !** 🎉

## ⚡ Performance

- **UUID v4** pour noms de fichiers uniques (évite collisions)
- **Cache Control** : `public, max-age=31536000` (1 an)
- **Upload direct** : Sans fichiers temporaires
- **Singleton** : Réutilisation de l'instance `Storage` Google

## 🚨 Error Handling

```typescript
try {
  const result = await storage.uploadImage(options);
  console.log('Upload success:', result.url);
} catch (error) {
  // Format: "Failed to upload image to Google Cloud Storage: [error message]"
  console.error('Upload failed:', error.message);
}
```

## 📝 Notes

- Noms de fichiers générés automatiquement avec UUID v4
- URLs publiques au format : `https://storage.googleapis.com/{bucket}/{folder}/{filename}`
- Le bucket doit exister et être configuré pour accès public si nécessaire
- Permissions IAM requises : `storage.objects.create`, `storage.objects.get`, `storage.objects.delete`

## 🔗 Références

- [Google Cloud Storage Node.js Client](https://github.com/googleapis/nodejs-storage)
- [GCS Best Practices](https://cloud.google.com/storage/docs/best-practices)
- [IAM Permissions](https://cloud.google.com/storage/docs/access-control/iam-permissions)
