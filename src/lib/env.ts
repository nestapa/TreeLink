export const getAppName = (): string => {
  return process.env.NEXT_PUBLIC_APP_NAME || 'TreeLink';
};

export const getDomain = (): string => {
  if (typeof window !== 'undefined') {
    return window.location.host;
  }
  return 'tr.ee';
};

export const getDomainWithProtocol = (): string => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'https://tr.ee';
};
