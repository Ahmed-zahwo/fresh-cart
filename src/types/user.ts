
export type ProfileUser = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
};

export type ProfileUpdatePayload = {
  name: string;
  email: string;
  phone: string;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  password: string;
  rePassword: string;
};
