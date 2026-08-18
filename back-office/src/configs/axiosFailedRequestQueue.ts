import axios, { AxiosError, AxiosRequestConfig } from 'axios';

type FailedRequest = {
  resolve: (value?: unknown) => void;
  reject: (error?: AxiosError) => void;
  config: AxiosRequestConfig;
};

export class AxiosFailedRequestQueue {
  private queue: Array<FailedRequest> = [];

  add(request: FailedRequest) {
    this.queue.push(request);
  }

  process(error: AxiosError | null = null) {
    this.queue.forEach(prom => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(axios(prom.config));
      }
    });
    this.clear();
  }

  rejectAll() {
    this.queue.forEach(prom => {
      prom.reject();
    });
    this.clear();
  }

  clear() {
    this.queue = [];
  }
}
