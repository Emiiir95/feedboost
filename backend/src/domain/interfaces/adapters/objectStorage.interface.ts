export interface SaveMediaImageOptions {
  extension: string;
  mimeType: string;
  image: Buffer;
}

export interface SaveImageResultInterface {
  url: string;
  filename: string;
}

export interface DeleteMediaImageOptions {
  filename: string;
}

export interface ObjectStorageInterface {
  saveMediaImage: (options: SaveMediaImageOptions) => Promise<SaveImageResultInterface>;
  deleteMediaImage: (options: DeleteMediaImageOptions) => Promise<void>;
}
