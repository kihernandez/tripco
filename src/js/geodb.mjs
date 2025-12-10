// geodb.mjs
const geoDbKey = import.meta.env.VITE_GEODB_API_KEY;
const host = "wft-geo-db.p.rapidapi.com";

export async function fetchGeoDb(url) {
  const res = await fetch(url, {
    headers: {
      "X-RapidAPI-Key": geoDbKey,
      "X-RapidAPI-Host": host,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("GeoDB error response:", text);
    throw new Error("GeoDB request failed");
  }
  return res.json();
}

//  Search cities by name prefix
export async function searchCitiesByName(namePrefix, limit = 10) {
  const url = `https://${host}/v1/geo/cities?namePrefix=${encodeURIComponent(
    namePrefix
  )}&limit=${limit}`;
  return fetchGeoDb(url);
}

// Get top cities (sorted by population)
export async function getTopCities(limit = 10, offset = 0) {
  const url = `https://${host}/v1/geo/cities?limit=${limit}&offset=${offset}&sort=-population`;
  return fetchGeoDb(url);
}

// Get top countries (sorted by population)
export async function getTopCountries(limit = 10) {
  const url = `https://${host}/v1/geo/countries?limit=${limit}&sort=-population`;
  return fetchGeoDb(url);
}

// Get regions
export async function getRegions(limit = 10) {
  const url = `https://${host}/v1/geo/regions?limit=${limit}`;
  return fetchGeoDb(url);
}
