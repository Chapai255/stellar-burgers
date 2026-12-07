import { INGREDIENTS_HAR_PATH } from './api';
import { readHarResponseBody } from './har';

export type TMockIngredient = {
  _id: string;
  name: string;
  type: string;
  price: number;
  calories: number;
};

const BUN_TYPE = 'bun';
const MAIN_TYPE = 'main';
const SAUCE_TYPE = 'sauce';

const { data: mockIngredients } = readHarResponseBody<{ data: TMockIngredient[] }>(
  INGREDIENTS_HAR_PATH
);

const getIngredientsByType = (type: string): TMockIngredient[] =>
  mockIngredients.filter((ingredient) => ingredient.type === type);

export const [firstBun, secondBun] = getIngredientsByType(BUN_TYPE);
export const [firstMain] = getIngredientsByType(MAIN_TYPE);
export const [firstSauce] = getIngredientsByType(SAUCE_TYPE);

export const allMockIngredients = mockIngredients;
