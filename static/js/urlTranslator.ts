export const translateKalturaUrl = (apiUrl: string): string => {
  const apiPattern =
    /https:\/\/api\.kltr\.nordu\.net\/p\/(\d+)\/sp\/\d+\/playManifest\/entryId\/([^/]+)\/flavorIds\/([^/]+)\/deliveryProfileId\/\d+\/protocol\/https\/format\/url\/name\/(.+)$/;

  const match = apiUrl.match(apiPattern);

  if (!match) {
    return apiUrl;
  }

  const [, partnerId, entryId, flavorId, fileName] = match;

  return `https://vod-cache.kaltura.nordu.net/p/${partnerId}/sp/${partnerId}00/serveFlavor/entryId/${entryId}/v/12/flavorId/${flavorId}/name/${fileName}`;
};
