
export type SignupPayload = {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type AuthUser = {
  _id?: string;
  name: string;
  email: string;
  role: string;
};

export type AuthResponse = {
  message: string;
  token: string;
  user: AuthUser;
};
