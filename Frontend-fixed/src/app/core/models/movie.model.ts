export interface Movie {
  movieId: number;
  movieName: string;
  movieDate: string;
  movieTime?: string;
  ticketPrice: string;
  posterUrl: string;
  dateOfCreation: string;
  theaterId: number;
}

export interface CreateMovieRequest {
  movieName: string;
  movieDate: string;   // ISO string – backend splits into date + time
  ticketPrice: string;
  posterUrl?: string;
  theaterId: number;
  dateOfCreation: string;
}
