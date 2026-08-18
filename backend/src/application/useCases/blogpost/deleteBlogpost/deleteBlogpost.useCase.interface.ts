export interface DeleteBlogpostUseCaseParamsInterface {
  blogpostId: string;
}

export interface DeleteBlogpostUseCaseInterface {
  executeDeleteBlogpost(params: DeleteBlogpostUseCaseParamsInterface): Promise<void>;
}
