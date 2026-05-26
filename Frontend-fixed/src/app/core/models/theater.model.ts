export interface Theater {
  theaterId: number;
  theaterName: string;
  landMark: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
}

export interface CreateTheaterRequest {
  theaterName: string;
  landMark: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
}
