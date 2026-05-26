export interface User {
  userId: number;
  firstName: string;
  lastName: string;
  contactNo: string;
  city: string;
  state: string;
  role: 'USER' | 'ADMIN';
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  contactNo: string;
  city: string;
  state: string;
  password: string;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  contactNo: string;
  city: string;
  state: string;
  password: string;
}
