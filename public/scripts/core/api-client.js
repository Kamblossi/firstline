import { collectionRank, state } from './shared.js';

let catalogPromise = null;

export async function fetchCatalog() {
  if (state.apiLoaded) {
    return { collections: state.apiCollections, catalog: state.apiCatalog };
  }
  if (catalogPromise) return catalogPromise;

  catalogPromise = fetch('/api/catalog', { headers: { Accept: 'application/json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data || !data.ok || !Array.isArray(data.catalog)) return null;
      state.apiCatalog = data.catalog;
      const collList = Array.isArray(data.collections) ? data.collections.slice() : [];
      collList.sort((a, b) => collectionRank(a.name) - collectionRank(b.name) || a.name.localeCompare(b.name));
      state.apiCollections = collList;
      state.apiLoaded = true;
      return { collections: state.apiCollections, catalog: state.apiCatalog };
    })
    .catch(() => null);

  return catalogPromise;
}

export async function uploadBriefFile(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/upload-brief', { method: 'POST', body: fd });
  const data = await res.json();
  if (!res.ok || !data.ok || !data.url) {
    throw new Error((data && data.error) || 'Upload failed.');
  }
  return data;
}

export async function submitInquiry(payload) {
  const res = await fetch('/api/inquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error((data && data.error) || 'Unable to submit inquiry.');
  }
  return data;
}
