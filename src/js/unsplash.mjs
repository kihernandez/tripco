// unsplash.mjs
export async function searchPhotos(query, count = 1) {
  const unsplashKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&client_id=${unsplashKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Unsplash request failed");
  return res.json();
}
