import { User } from '../models/user.model';
import { Theater } from '../models/theater.model';
import { Movie } from '../models/movie.model';
import { TicketRequest, CanceledTicket } from '../models/ticket.model';

export const MOCK_USERS: User[] = [
  { userId: 1, firstName: 'Rahul', lastName: 'Sharma', contactNo: '9876543210', city: 'Pune', state: 'Maharashtra', role: 'ADMIN' },
  { userId: 2, firstName: 'Priya', lastName: 'Mehta', contactNo: '9123456780', city: 'Mumbai', state: 'Maharashtra', role: 'USER' },
  { userId: 3, firstName: 'Amit', lastName: 'Desai', contactNo: '9988776655', city: 'Nashik', state: 'Maharashtra', role: 'USER' },
  { userId: 4, firstName: 'Sneha', lastName: 'Patil', contactNo: '8877665544', city: 'Pune', state: 'Maharashtra', role: 'USER' },
  { userId: 5, firstName: 'Vikram', lastName: 'Joshi', contactNo: '7766554433', city: 'Aurangabad', state: 'Maharashtra', role: 'USER' },
];

export const MOCK_THEATERS: Theater[] = [
  { theaterId: 1, theaterName: 'PVR Cinemas', landMark: 'Phoenix Mall', city: 'Pune', state: 'Maharashtra', country: 'India', pinCode: '411001' },
  { theaterId: 2, theaterName: 'INOX Multiplex', landMark: 'Bund Garden Road', city: 'Pune', state: 'Maharashtra', country: 'India', pinCode: '411006' },
  { theaterId: 3, theaterName: 'Cinepolis', landMark: 'Amanora Mall', city: 'Hadapsar', state: 'Maharashtra', country: 'India', pinCode: '411028' },
  { theaterId: 4, theaterName: 'Carnival Cinemas', landMark: 'Camp Area', city: 'Pune', state: 'Maharashtra', country: 'India', pinCode: '411001' },
];

export const MOCK_MOVIES: Movie[] = [
  { movieId: 1, movieName: 'Attack on Titan: The Final Season', movieDate: '2026-06-10T18:30:00Z', ticketPrice: '290', posterUrl: 'storage/posters/aot.png', dateOfCreation: '2026-05-01T08:00:00Z', theaterId: 1 },
  { movieId: 2, movieName: 'Kalki 2898 AD', movieDate: '2026-06-15T19:00:00Z', ticketPrice: '350', posterUrl: 'storage/posters/kalki.png', dateOfCreation: '2026-05-02T09:00:00Z', theaterId: 2 },
  { movieId: 3, movieName: 'Pushpa 2: The Rule', movieDate: '2026-06-20T20:00:00Z', ticketPrice: '320', posterUrl: 'storage/posters/pushpa2.png', dateOfCreation: '2026-05-03T10:00:00Z', theaterId: 1 },
  { movieId: 4, movieName: 'Stree 3', movieDate: '2026-07-01T17:30:00Z', ticketPrice: '250', posterUrl: 'storage/posters/stree3.png', dateOfCreation: '2026-05-05T08:30:00Z', theaterId: 3 },
  { movieId: 5, movieName: 'Jawan Returns', movieDate: '2026-07-10T20:30:00Z', ticketPrice: '400', posterUrl: 'storage/posters/jawan2.png', dateOfCreation: '2026-05-10T11:00:00Z', theaterId: 4 },
  { movieId: 6, movieName: 'RRR 2', movieDate: '2026-08-01T18:00:00Z', ticketPrice: '380', posterUrl: 'storage/posters/rrr2.png', dateOfCreation: '2026-05-12T09:00:00Z', theaterId: 2 },
];

export const MOCK_TICKET_REQUESTS: TicketRequest[] = [
  { requestId: 1, userID: 1, movieId: 1, sitNo: 'A1', dateOfCreation: '2026-05-15T10:00:00Z', status: 'ALLOCATED' },
  { requestId: 2, userID: 2, movieId: 2, sitNo: 'B5', dateOfCreation: '2026-05-16T11:00:00Z', status: 'IN QUEUE' },
  { requestId: 3, userID: 3, movieId: 3, sitNo: 'C3', dateOfCreation: '2026-05-17T12:00:00Z', status: 'ALLOCATED' },
  { requestId: 4, userID: 4, movieId: 1, sitNo: 'D2', dateOfCreation: '2026-05-18T09:00:00Z', status: 'REJECTED' },
  { requestId: 5, userID: 5, movieId: 4, sitNo: 'A8', dateOfCreation: '2026-05-19T14:00:00Z', status: 'IN QUEUE' },
  { requestId: 6, userID: 2, movieId: 5, dateOfCreation: '2026-05-20T08:30:00Z', status: 'IN QUEUE' },
];

export const MOCK_CANCELED_TICKETS: CanceledTicket[] = [
  { canceledId: 1, userID: 1, movieId: 2, sitNo: 'B3', dateOfCreation: '2026-05-14T09:00:00Z', status: 'CANCELED', ticketImageUrl: 'storage/tickets/canceled_1.png' },
  { canceledId: 2, userID: 3, movieId: 1, sitNo: 'C7', dateOfCreation: '2026-05-13T14:00:00Z', status: 'IN QUEUE', ticketImageUrl: 'storage/tickets/canceled_2.png' },
  { canceledId: 3, userID: 4, movieId: 3, sitNo: 'A4', dateOfCreation: '2026-05-12T10:30:00Z', status: 'REJECTED', ticketImageUrl: 'storage/tickets/canceled_3.png' },
];
