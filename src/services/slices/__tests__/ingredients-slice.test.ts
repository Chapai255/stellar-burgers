import { fetchIngredients, ingredientsReducer } from '../ingredients-slice';
import { anotherBun, bun, main, sauce } from './fixtures';

import type { TIngredientsState } from '@utils-types';

const REQUEST_ID = 'test-request-id';
const UNKNOWN_ACTION = { type: 'UNKNOWN' };
const DEFAULT_ERROR_MESSAGE = 'Не удалось загрузить ингредиенты';

const initialState: TIngredientsState = {
  items: [],
  isLoading: true,
  error: null,
};

describe('редьюсер ingredients', () => {
  describe('неизвестный экшен', () => {
    it('возвращает начальное состояние, если состояние не передано', () => {
      const state = ingredientsReducer(undefined, UNKNOWN_ACTION);

      expect(state).toEqual(initialState);
    });

    it('не меняет текущее состояние', () => {
      const currentState: TIngredientsState = {
        items: [bun],
        isLoading: false,
        error: null,
      };

      const state = ingredientsReducer(currentState, UNKNOWN_ACTION);

      expect(state).toBe(currentState);
    });
  });

  describe('fetchIngredients.pending', () => {
    it('включает загрузку', () => {
      const currentState: TIngredientsState = { ...initialState, isLoading: false };

      const state = ingredientsReducer(
        currentState,
        fetchIngredients.pending(REQUEST_ID)
      );

      expect(state.isLoading).toBe(true);
    });

    it('сбрасывает прошлую ошибку и сохраняет уже загруженные ингредиенты', () => {
      const currentState: TIngredientsState = {
        items: [bun],
        isLoading: false,
        error: 'Прошлая ошибка',
      };

      const state = ingredientsReducer(
        currentState,
        fetchIngredients.pending(REQUEST_ID)
      );

      expect(state).toEqual({ items: [bun], isLoading: true, error: null });
    });
  });

  describe('fetchIngredients.fulfilled', () => {
    it('сохраняет ингредиенты и выключает загрузку', () => {
      const ingredients = [bun, main, sauce];

      const state = ingredientsReducer(
        initialState,
        fetchIngredients.fulfilled(ingredients, REQUEST_ID)
      );

      expect(state).toEqual({ items: ingredients, isLoading: false, error: null });
    });

    it('заменяет прежний список новым', () => {
      const currentState: TIngredientsState = {
        items: [bun],
        isLoading: true,
        error: null,
      };

      const state = ingredientsReducer(
        currentState,
        fetchIngredients.fulfilled([anotherBun, sauce], REQUEST_ID)
      );

      expect(state.items).toEqual([anotherBun, sauce]);
    });

    it('не изменяет предыдущее состояние', () => {
      const currentState: TIngredientsState = { ...initialState };

      ingredientsReducer(currentState, fetchIngredients.fulfilled([bun], REQUEST_ID));

      expect(currentState).toEqual(initialState);
    });
  });

  describe('fetchIngredients.rejected', () => {
    it('выключает загрузку и сохраняет текст ошибки', () => {
      const state = ingredientsReducer(
        initialState,
        fetchIngredients.rejected(new Error('Ошибка сети'), REQUEST_ID)
      );

      expect(state).toEqual({ items: [], isLoading: false, error: 'Ошибка сети' });
    });

    it('подставляет текст по умолчанию, если у ошибки нет сообщения', () => {
      const errorWithoutMessage = { name: 'ApiError' } as Error;

      const state = ingredientsReducer(
        initialState,
        fetchIngredients.rejected(errorWithoutMessage, REQUEST_ID)
      );

      expect(state.error).toBe(DEFAULT_ERROR_MESSAGE);
      expect(state.isLoading).toBe(false);
    });

    it('не стирает ранее загруженные ингредиенты', () => {
      const currentState: TIngredientsState = {
        items: [bun],
        isLoading: true,
        error: null,
      };

      const state = ingredientsReducer(
        currentState,
        fetchIngredients.rejected(new Error('Ошибка сети'), REQUEST_ID)
      );

      expect(state.items).toEqual([bun]);
    });
  });
});
