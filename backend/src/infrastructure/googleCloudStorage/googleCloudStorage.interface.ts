export interface UploadImageOptions {
  buffer: Buffer;
  extension: string;
  mimeType: string;
  folder?: string;
  bucket: string;
  customFilename?: string; // If provided, uses this filename instead of generating a UUID
}

export interface UploadImageResultInterface {
  url: string;
  filename: string;
  size: number;
}

export interface DownloadImageOptions {
  filename: string;
  folder?: string;
  bucket: string;
}

export interface DownloadImageResultInterface {
  buffer: Buffer;
}

export interface DeleteImageOptions {
  filename: string;
  folder?: string;
  bucket: string;
}

export interface GoogleCloudStorageInterface {
  uploadImage: (options: UploadImageOptions) => Promise<UploadImageResultInterface>;
  downloadImage: (options: DownloadImageOptions) => Promise<DownloadImageResultInterface>;
  deleteImage: (options: DeleteImageOptions) => Promise<void>;
}
