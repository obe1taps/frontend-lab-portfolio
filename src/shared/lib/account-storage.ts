export function browserStorage() {
  try { return window.localStorage } catch { return undefined }
}

export function accountNamespace(project: string, userId: string) {
  return `${encodeURIComponent(project)}:${userId}`
}
