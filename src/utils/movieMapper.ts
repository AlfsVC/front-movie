/**
 * Mapea los datos de película de la API a un formato estándar
 * Soporta tanto camelCase como snake_case
 */
export function normalizeMovie(movie: any) {
  return {
    id: movie.id,
    tmdbId: movie.tmdbId || movie.tmdb_id,
    title: movie.title,
    posterPath: movie.posterPath || movie.poster_path,
    overview: movie.overview || movie.description,
    releaseDate: movie.releaseDate || movie.release_date,
    voteAverage: movie.voteAverage || movie.vote_average || movie.rating,
    runtime: movie.runtime,
    genres: movie.genres,
    genreIds: movie.genreIds || movie.genre_ids,
    // Mantener los campos originales para compatibilidad
    ...movie,
  };
}

export function normalizeMovies(movies: any[]) {
  return movies.map(normalizeMovie);
}
