import z from 'zod';

export const callbackURLSchema = z.string().refine((url) => {
  const allowedBaseURL = process.env.BASE_URL ?? '';
  return checkAllowedCallbackURL(allowedBaseURL, url);
}, "L'URL de redirection n'est pas valide");

export const checkAllowedCallbackURL = (allowedBaseURL: string, url: string | undefined) => {
  if (!url) {
    return true;
  }
  try {
    const parsedUrl = new URL(url);
    const parsedBaseUrl = new URL(allowedBaseURL);
    return (
      ['http:', 'https:'].includes(parsedBaseUrl.protocol) &&
      parsedBaseUrl.protocol === parsedUrl.protocol &&
      parsedBaseUrl.origin === parsedUrl.origin
    );
  } catch {
    return false;
  }
};
