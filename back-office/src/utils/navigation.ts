import { NavigateFunction } from 'react-router-dom';

/**
 * Go back in history if possible, otherwise navigate to the fallback URL.
 */
export const goBackOrFallback = (navigate: NavigateFunction, fallback: string) => {
  const historyIdx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
  if (historyIdx > 0) {
    navigate(-1);
  } else {
    navigate(fallback);
  }
};
