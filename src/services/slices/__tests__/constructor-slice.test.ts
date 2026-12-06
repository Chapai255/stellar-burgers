import {
  addIngredient,
  constructorReducer,
  moveIngredient,
  removeIngredient,
} from '../constructor-slice';
import { createOrder } from '../order-slice';
import { anotherBun, anotherMain, bun, main, order, sauce } from './fixtures';

import type { TConstructorState, TIngredient } from '@utils-types';

const REQUEST_ID = 'test-request-id';
const UNKNOWN_ACTION = { type: 'UNKNOWN' };
const MISSING_ID = 'missing-id';
const ORDER_INGREDIENT_IDS = [bun._id, main._id, bun._id];

const initialState: TConstructorState = {
  bun: null,
  ingredients: [],
};

/* Собираем состояние через сам редьюсер, чтобы у начинок были настоящие id. */
const buildState = (...ingredients: TIngredient[]): TConstructorState =>
  ingredients.reduce(
    (state, ingredient) => constructorReducer(state, addIngredient(ingredient)),
    initialState
  );

const getIngredientNames = (state: TConstructorState): string[] =>
  state.ingredients.map((item) => item.name);

describe('редьюсер burgerConstructor', () => {
  describe('неизвестный экшен', () => {
    it('возвращает начальное состояние, если состояние не передано', () => {
      const state = constructorReducer(undefined, UNKNOWN_ACTION);

      expect(state).toEqual(initialState);
    });

    it('не меняет текущее состояние', () => {
      const currentState = buildState(bun, main);

      const state = constructorReducer(currentState, UNKNOWN_ACTION);

      expect(state).toBe(currentState);
    });
  });

  describe('addIngredient', () => {
    it('кладёт булку в поле bun и добавляет ей id', () => {
      const state = constructorReducer(initialState, addIngredient(bun));

      expect(state.bun).toMatchObject(bun);
      expect(typeof state.bun?.id).toBe('string');
      expect(state.ingredients).toEqual([]);
    });

    it('заменяет ранее выбранную булку', () => {
      const currentState = buildState(bun);

      const state = constructorReducer(currentState, addIngredient(anotherBun));

      expect(state.bun).toMatchObject(anotherBun);
      expect(typeof state.bun?.id).toBe('string');
    });

    it('добавляет начинки и соусы в конец списка в порядке добавления', () => {
      const state = buildState(main, sauce, anotherMain);

      expect(getIngredientNames(state)).toEqual([
        main.name,
        sauce.name,
        anotherMain.name,
      ]);
      expect(state.bun).toBeNull();
    });

    it('даёт одинаковым ингредиентам разные id', () => {
      const state = buildState(main, main);

      expect(state.ingredients).toHaveLength(2);
      expect(state.ingredients[0].id).not.toBe(state.ingredients[1].id);
    });

    it('не изменяет предыдущее состояние', () => {
      const currentState = buildState(bun);

      constructorReducer(currentState, addIngredient(main));

      expect(currentState.ingredients).toEqual([]);
    });
  });

  describe('removeIngredient', () => {
    it('удаляет начинку по id', () => {
      const currentState = buildState(main, sauce);
      const [removedItem] = currentState.ingredients;

      const state = constructorReducer(currentState, removeIngredient(removedItem.id));

      expect(getIngredientNames(state)).toEqual([sauce.name]);
    });

    it('удаляет только одну из двух одинаковых начинок', () => {
      const currentState = buildState(main, main);
      const [removedItem] = currentState.ingredients;

      const state = constructorReducer(currentState, removeIngredient(removedItem.id));

      expect(state.ingredients).toHaveLength(1);
      expect(state.ingredients[0].id).not.toBe(removedItem.id);
    });

    it('не меняет список, если id не найден', () => {
      const currentState = buildState(main);

      const state = constructorReducer(currentState, removeIngredient(MISSING_ID));

      expect(state.ingredients).toEqual(currentState.ingredients);
    });

    it('не трогает булку', () => {
      const currentState = buildState(bun, main);
      const [removedItem] = currentState.ingredients;

      const state = constructorReducer(currentState, removeIngredient(removedItem.id));

      expect(state.bun).toEqual(currentState.bun);
    });
  });

  describe('moveIngredient', () => {
    it('поднимает ингредиент на одну позицию вверх', () => {
      const currentState = buildState(main, sauce, anotherMain);

      const state = constructorReducer(
        currentState,
        moveIngredient({ index: 1, direction: 'up' })
      );

      expect(getIngredientNames(state)).toEqual([
        sauce.name,
        main.name,
        anotherMain.name,
      ]);
    });

    it('опускает ингредиент на одну позицию вниз', () => {
      const currentState = buildState(main, sauce, anotherMain);

      const state = constructorReducer(
        currentState,
        moveIngredient({ index: 1, direction: 'down' })
      );

      expect(getIngredientNames(state)).toEqual([
        main.name,
        anotherMain.name,
        sauce.name,
      ]);
    });

    it('не двигает первый ингредиент вверх', () => {
      const currentState = buildState(main, sauce);

      const state = constructorReducer(
        currentState,
        moveIngredient({ index: 0, direction: 'up' })
      );

      expect(getIngredientNames(state)).toEqual([main.name, sauce.name]);
    });

    it('не двигает последний ингредиент вниз', () => {
      const currentState = buildState(main, sauce);

      const state = constructorReducer(
        currentState,
        moveIngredient({ index: 1, direction: 'down' })
      );

      expect(getIngredientNames(state)).toEqual([main.name, sauce.name]);
    });
  });

  describe('createOrder', () => {
    const filledState = (): TConstructorState => buildState(bun, main, sauce);

    it('pending не меняет состояние', () => {
      const currentState = filledState();

      const state = constructorReducer(
        currentState,
        createOrder.pending(REQUEST_ID, ORDER_INGREDIENT_IDS)
      );

      expect(state).toBe(currentState);
    });

    it('rejected не меняет состояние: собранный бургер остаётся', () => {
      const currentState = filledState();

      const state = constructorReducer(
        currentState,
        createOrder.rejected(new Error('Ошибка сети'), REQUEST_ID, ORDER_INGREDIENT_IDS)
      );

      expect(state).toBe(currentState);
    });

    it('fulfilled очищает конструктор', () => {
      const state = constructorReducer(
        filledState(),
        createOrder.fulfilled(order, REQUEST_ID, ORDER_INGREDIENT_IDS)
      );

      expect(state).toEqual(initialState);
    });
  });
});
