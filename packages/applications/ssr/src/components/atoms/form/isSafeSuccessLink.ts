export const isSafeSuccessLink = (url: string) =>
  url.startsWith('/') &&
  !url.startsWith('//') &&
  !url.includes('\\') &&
  !Array.from(url).some((character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127;
  });
