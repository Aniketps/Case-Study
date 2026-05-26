/**
 * Backend statuses (lowercase from DB):
 *   REQUEST_QUEUE.STATUS: 'pending' | 'confirmed' | 'cancelled' | 'expired' | 'approved'
 *   CANCEL_REQUEST.STATUS: 'pending' | 'approved' | 'rejected'
 *
 * The backend lowercases all status values. We use the backend's actual values here.
 */
export type TicketRequestStatus = 'pending' | 'confirmed' | 'cancelled' | 'expired' | 'approved' | 'rejected';
export type CancellationStatus  = 'pending' | 'approved' | 'rejected';

export interface TicketRequest {
  requestId: number;
  userId: number;      // backend returns 'userId' (camelCase)
  movieId: number;
  sitNo?: string;
  dateOfCreation: string;
  status: TicketRequestStatus;
  priority?: number;
}

export interface CreateTicketRequest {
  userId: number;
  movieId: number;
}

export interface UpdateTicketStatusRequest {
  status: TicketRequestStatus;
}

export interface CanceledTicket {
  cancelId: number;    // backend returns 'cancelId' not 'canceledId'
  userId: number;
  movieId: number;
  sitNo: string;
  dateOfCreation: string;
  status: CancellationStatus;
  ticketImageUrl: string;
}

export interface CreateCancellationRequest {
  userId: number;
  movieId: number;
  sitNo: string;
  ticketImageUrl: string;
}

export interface UpdateCancellationStatusRequest {
  status: CancellationStatus;
}
