export function canUploadPhotos(today: Date, endDate: Date) {
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const endUtc = Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate());
  return todayUtc > endUtc;
}

export function remainingPhotoSlots(photoCount: number, maxPhotos = 5) {
  if (photoCount >= maxPhotos) return 0;
  if (photoCount < 0) return maxPhotos;
  return maxPhotos - photoCount;
}
