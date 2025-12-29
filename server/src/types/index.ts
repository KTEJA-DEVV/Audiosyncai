// Server-side types

export interface JWTPayload {
  id: string;
  email: string;
  role: string;
}

export interface RequestWithUser extends Express.Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

