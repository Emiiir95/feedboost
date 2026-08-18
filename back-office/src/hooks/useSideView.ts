import { useState } from 'react';

type SideViewParams = Record<string, string | number | boolean | undefined | null>;

export type SideViewState<T, K> = {
  display: T | null;
  params: K | null;
  title: string | null;
};

export type SideViewActions<T, K> = {
  openRequest: (display: T, title: string, params?: K) => void;
  closeRequest: () => void;
};

export const useSideView = <T extends string, K extends SideViewParams>(): [
  SideViewState<T, K>,
  SideViewActions<T, K>,
] => {
  const [sideViewState, setSideViewState] = useState<SideViewState<T, K>>({
    display: null,
    params: null,
    title: null,
  });

  const openRequest = (display: T, title: string, params?: K) => {
    setSideViewState({
      display,
      params: params ?? null,
      title,
    });
  };

  const closeRequest = () => {
    setSideViewState({
      display: null,
      params: null,
      title: null,
    });
  };

  return [
    sideViewState,
    {
      openRequest,
      closeRequest,
    },
  ];
};
