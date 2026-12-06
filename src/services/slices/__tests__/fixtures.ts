import type { TIngredient, TOrder } from '@utils-types';

/* Общие тестовые данные для тестов слайсов. */
export const bun: TIngredient = {
  _id: 'bun-1',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 53,
  calories: 420,
  price: 1255,
  image: 'https://example.com/bun-1.png',
  image_large: 'https://example.com/bun-1-large.png',
  image_mobile: 'https://example.com/bun-1-mobile.png',
};

export const anotherBun: TIngredient = {
  ...bun,
  _id: 'bun-2',
  name: 'Флюоресцентная булка R2-D3',
  price: 988,
};

export const main: TIngredient = {
  ...bun,
  _id: 'main-1',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  price: 424,
};

export const anotherMain: TIngredient = {
  ...bun,
  _id: 'main-2',
  name: 'Филе Люминесцентного тетраодонтимформа',
  type: 'main',
  price: 988,
};

export const sauce: TIngredient = {
  ...bun,
  _id: 'sauce-1',
  name: 'Соус Spicy-X',
  type: 'sauce',
  price: 90,
};

export const order: TOrder = {
  _id: 'order-1',
  status: 'done',
  name: 'Краторный space бургер',
  createdAt: '2026-12-06T10:00:00.000Z',
  updatedAt: '2026-12-06T10:00:01.000Z',
  number: 54321,
  ingredients: [bun._id, main._id, bun._id],
};
