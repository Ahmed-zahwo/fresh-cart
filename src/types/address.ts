export type Address = {
  _id: string;
  city: string;
  details: string;
  name: string;
  phone: string;
};

export type AddressCreatePayload = Omit<Address, "_id">;

export type AddressListResponse = {
  results: number;
  status: string;
  data: Address[];
};

export type AddressCreateResponse = {
  data: Address[];
  message: string;
  status: string;
};
