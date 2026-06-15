export const validateUrl = (urlStr) => {
  if (!urlStr) return false;
  try {
    const parsedUrl = new URL(urlStr);
    return ['http:', 'https:'].includes(parsedUrl.protocol);
  } catch (err) {
    return false;
  }
};

export default validateUrl;
