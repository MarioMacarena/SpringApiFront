export const roomTypes = ["SINGLE", "DOUBLE", "SUITE"] as const;

export type RoomType = (typeof roomTypes)[number];

export type Room = {
  id: number;
  version: number;
  hotelId: number;
  hotelName: string;
  roomNumber: string;
  type: RoomType;
  pricePerNight: number;
  capacity: number;
  available: boolean;
};

export type RoomsListParams = {
  hotelId?: number;
};

export type RoomPayload = {
  hotelId: number;
  roomNumber: string;
  type: RoomType;
  pricePerNight: number;
  capacity: number;
  available: boolean;
};

export type UpdateRoomPayload = RoomPayload & {
  version: number;
};
