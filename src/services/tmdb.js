// Free TMDB API (https://www.themoviedb.org/settings/api) – set REACT_APP_TMDB_KEY
export const TMDB_KEY = process.env.REACT_APP_TMDB_KEY;
export const TMDB_URL = "https://api.themoviedb.org/3";
export const imageURL = (path, size = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : "";

export const tmdbParams = (extra = {}) => ({
  params: { api_key: TMDB_KEY, language: "en-US", ...extra },
});
