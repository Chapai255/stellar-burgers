import { ORDER_HAR_PATH } from './api';
import { readHarResponseBody } from './har';

export const { order: mockOrder } = readHarResponseBody<{ order: { number: number } }>(
  ORDER_HAR_PATH
);

export const mockOrderNumber = mockOrder.number;
