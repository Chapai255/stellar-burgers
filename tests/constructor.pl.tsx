import { expect, test } from '@playwright/test';

import {
  INGREDIENTS_HAR_PATH,
  INGREDIENTS_URL_PATTERN,
  ORDERS_URL_PATTERN,
  ORDER_HAR_PATH,
  USER_HAR_PATH,
  USER_URL_PATTERN,
} from './mocks/api';
import { mockAccessToken, mockRefreshToken, mockUser } from './mocks/auth';
import {
  allMockIngredients,
  firstBun,
  firstMain,
  firstSauce,
  secondBun,
} from './mocks/ingredients';
import { mockOrderNumber } from './mocks/order';

import type { TMockIngredient } from './mocks/ingredients';
import type { Locator, Page } from '@playwright/test';

const IMAGES_URL_PATTERN = 'https://code.s3.yandex.net/**';

const HOME_URL = '/';
const LOGIN_URL_PATTERN = /\/login$/;
const ORDERS_URL_SUFFIX = '/api/orders';
const POST_METHOD = 'POST';

const ACCESS_TOKEN_COOKIE_NAME = 'accessToken';
const REFRESH_TOKEN_STORAGE_KEY = 'refreshToken';
const COOKIE_DOMAIN = 'localhost';
const COOKIE_PATH = '/';

const ORDER_BUTTON_NAME = 'Оформить заказ';
const BUN_PLACEHOLDER = 'Выберите булки';
const FILLING_PLACEHOLDER = 'Выберите начинку';
const INGREDIENT_MODAL_TITLE = 'Детали ингредиента';
const CALORIES_LABEL = 'Калории, ккал';
const ORDER_ID_LABEL = 'идентификатор заказа';
const CLOSE_BUTTON_NAME = 'Закрыть';
const OVERLAY_CLICK_POSITION = { x: 5, y: 5 };
const BUNS_PER_BURGER = 2;

/* Подменяем запрос к серверу ответом из HAR-файла. Запросы, которых в файле нет,
   обрываются, поэтому тест не ходит в настоящий бэкенд. */
const mockHarRequest = async (
  page: Page,
  harPath: string,
  urlPattern: string
): Promise<void> => {
  await page.routeFromHAR(harPath, { url: urlPattern, notFound: 'abort' });
};

/* Картинки лежат на внешнем хосте: блокируем их, чтобы тесты не зависели от сети. */
const mockIngredientsRequest = async (page: Page): Promise<void> => {
  await page.route(IMAGES_URL_PATTERN, (route) => route.abort());
  await mockHarRequest(page, INGREDIENTS_HAR_PATH, INGREDIENTS_URL_PATTERN);
};

/* Карточка ингредиента в списке: единственный элемент списка со ссылкой. */
const getIngredientCard = (page: Page, ingredient: TMockIngredient): Locator =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link') })
    .filter({ hasText: ingredient.name });

const getBurgerConstructor = (page: Page): Locator =>
  page.locator('section', { hasText: ORDER_BUTTON_NAME });

const getModal = (page: Page): Locator => page.locator('[class*="modal__modal"]');

const getOverlay = (page: Page): Locator => page.locator('[class*="modal-overlay"]');

const addIngredientToConstructor = async (
  page: Page,
  ingredient: TMockIngredient
): Promise<void> => {
  await getIngredientCard(page, ingredient).getByRole('button').click();
};

const openIngredientModal = async (
  page: Page,
  ingredient: TMockIngredient
): Promise<void> => {
  await getIngredientCard(page, ingredient).getByRole('link').click();
};

const closeModalByCross = async (page: Page): Promise<void> => {
  await getModal(page)
    .getByRole('button', { name: CLOSE_BUTTON_NAME })
    .locator('svg')
    .click();
};

test.describe('добавление ингредиентов в конструктор', () => {
  test.beforeEach(async ({ page }) => {
    await mockIngredientsRequest(page);
    await page.goto(HOME_URL);
  });

  test('список ингредиентов отображается из мокового ответа', async ({ page }) => {
    for (const ingredient of allMockIngredients) {
      await expect(getIngredientCard(page, ingredient)).toBeVisible();
    }
  });

  test('булка добавляется в конструктор сверху и снизу', async ({ page }) => {
    const burgerConstructor = getBurgerConstructor(page);

    await expect(burgerConstructor.getByText(BUN_PLACEHOLDER)).toHaveCount(
      BUNS_PER_BURGER
    );

    await addIngredientToConstructor(page, firstBun);

    await expect(
      burgerConstructor.getByText(`${firstBun.name} (верх)`, { exact: true })
    ).toBeVisible();
    await expect(
      burgerConstructor.getByText(`${firstBun.name} (низ)`, { exact: true })
    ).toBeVisible();
    await expect(burgerConstructor.getByText(BUN_PLACEHOLDER)).toHaveCount(0);
  });

  test('новая булка заменяет ранее добавленную', async ({ page }) => {
    const burgerConstructor = getBurgerConstructor(page);

    await addIngredientToConstructor(page, firstBun);
    await addIngredientToConstructor(page, secondBun);

    await expect(
      burgerConstructor.getByText(`${secondBun.name} (верх)`, { exact: true })
    ).toBeVisible();
    await expect(
      burgerConstructor.getByText(`${secondBun.name} (низ)`, { exact: true })
    ).toBeVisible();
    await expect(
      burgerConstructor.getByText(`${firstBun.name} (верх)`, { exact: true })
    ).toHaveCount(0);
    await expect(
      burgerConstructor.getByText(`${firstBun.name} (низ)`, { exact: true })
    ).toHaveCount(0);
  });

  test('начинка и соус добавляются в центральную часть конструктора', async ({
    page,
  }) => {
    const burgerConstructor = getBurgerConstructor(page);

    await expect(burgerConstructor.getByText(FILLING_PLACEHOLDER)).toBeVisible();

    await addIngredientToConstructor(page, firstMain);
    await addIngredientToConstructor(page, firstSauce);

    await expect(
      burgerConstructor.getByText(firstMain.name, { exact: true })
    ).toBeVisible();
    await expect(
      burgerConstructor.getByText(firstSauce.name, { exact: true })
    ).toBeVisible();
    await expect(burgerConstructor.getByText(FILLING_PLACEHOLDER)).toHaveCount(0);
  });

  test('стоимость бургера считается по добавленным ингредиентам', async ({ page }) => {
    const burgerConstructor = getBurgerConstructor(page);
    const bunsPrice = firstBun.price * BUNS_PER_BURGER;

    await addIngredientToConstructor(page, firstBun);
    await expect(
      burgerConstructor.getByText(String(bunsPrice), { exact: true })
    ).toBeVisible();

    await addIngredientToConstructor(page, firstMain);
    await expect(
      burgerConstructor.getByText(String(bunsPrice + firstMain.price), { exact: true })
    ).toBeVisible();
  });
});

test.describe('модальное окно ингредиента', () => {
  test.beforeEach(async ({ page }) => {
    await mockIngredientsRequest(page);
    await page.goto(HOME_URL);
  });

  test('открывается по клику на ингредиент и меняет адрес страницы', async ({
    page,
  }) => {
    await openIngredientModal(page, firstMain);

    await expect(page).toHaveURL(new RegExp(`/ingredients/${firstMain._id}$`));
    await expect(
      getModal(page).getByRole('heading', { name: INGREDIENT_MODAL_TITLE })
    ).toBeVisible();
  });

  test('закрывается по клику на крестик', async ({ page }) => {
    await openIngredientModal(page, firstMain);
    await expect(getModal(page)).toBeVisible();

    await closeModalByCross(page);

    await expect(getModal(page)).toHaveCount(0);
    await expect(page).toHaveURL(HOME_URL);
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    await openIngredientModal(page, firstMain);
    await expect(getModal(page)).toBeVisible();

    await getOverlay(page).click({ position: OVERLAY_CLICK_POSITION });

    await expect(getModal(page)).toHaveCount(0);
    await expect(page).toHaveURL(HOME_URL);
  });

  test.describe('показывает данные ингредиента, по которому кликнули', () => {
    for (const ingredient of [firstBun, firstMain, firstSauce]) {
      test(`ингредиент «${ingredient.name}»`, async ({ page }) => {
        const modal = getModal(page);
        const otherIngredients = allMockIngredients.filter(
          (item) => item._id !== ingredient._id
        );

        await openIngredientModal(page, ingredient);

        await expect(modal.getByText(ingredient.name, { exact: true })).toBeVisible();
        await expect(
          modal.getByRole('listitem').filter({ hasText: CALORIES_LABEL })
        ).toContainText(String(ingredient.calories));

        for (const otherIngredient of otherIngredients) {
          await expect(modal.getByText(otherIngredient.name)).toHaveCount(0);
        }
      });
    }
  });
});

test.describe('оформление заказа', () => {
  test.describe('авторизованный пользователь', () => {
    test.beforeEach(async ({ page, context }) => {
      await mockIngredientsRequest(page);
      await mockHarRequest(page, USER_HAR_PATH, USER_URL_PATTERN);
      await mockHarRequest(page, ORDER_HAR_PATH, ORDERS_URL_PATTERN);

      /* Подставляем моковые токены ещё до загрузки приложения. */
      await context.addCookies([
        {
          name: ACCESS_TOKEN_COOKIE_NAME,
          value: encodeURIComponent(mockAccessToken),
          domain: COOKIE_DOMAIN,
          path: COOKIE_PATH,
        },
      ]);
      await page.addInitScript(({ key, token }) => localStorage.setItem(key, token), {
        key: REFRESH_TOKEN_STORAGE_KEY,
        token: mockRefreshToken,
      });

      await page.goto(HOME_URL);

      /* Имя в шапке появляется, когда данные пользователя уже получены. */
      await expect(page.getByText(mockUser.name, { exact: true })).toBeVisible();
    });

    test('заказ создаётся, модальное окно показывает номер, конструктор очищается', async ({
      page,
    }) => {
      const burgerConstructor = getBurgerConstructor(page);

      await addIngredientToConstructor(page, firstBun);
      await addIngredientToConstructor(page, firstMain);
      await addIngredientToConstructor(page, firstSauce);

      const [orderRequest] = await Promise.all([
        page.waitForRequest(
          (request) =>
            request.url().endsWith(ORDERS_URL_SUFFIX) && request.method() === POST_METHOD
        ),
        page.getByRole('button', { name: ORDER_BUTTON_NAME }).click(),
      ]);

      /* В заказ уходят id булки (сверху и снизу) и начинок, а токен — в заголовке. */
      expect(orderRequest.postDataJSON()).toEqual({
        ingredients: [firstBun._id, firstMain._id, firstSauce._id, firstBun._id],
      });
      expect(orderRequest.headers().authorization).toBe(mockAccessToken);

      const orderModal = getModal(page);
      const orderNumber = orderModal.getByRole('heading', {
        name: String(mockOrderNumber),
        exact: true,
      });
      await expect(orderNumber).toBeVisible();
      await expect(orderModal.getByText(ORDER_ID_LABEL)).toBeVisible();

      await expect(burgerConstructor.getByText(BUN_PLACEHOLDER)).toHaveCount(
        BUNS_PER_BURGER
      );
      await expect(burgerConstructor.getByText(FILLING_PLACEHOLDER)).toBeVisible();
      await expect(
        burgerConstructor.getByText(firstMain.name, { exact: true })
      ).toHaveCount(0);

      await closeModalByCross(page);

      await expect(orderNumber).toHaveCount(0);
      await expect(getModal(page)).toHaveCount(0);
    });
  });

  test.describe('неавторизованный пользователь', () => {
    test('при попытке оформить заказ его перенаправляет на страницу входа', async ({
      page,
    }) => {
      await mockIngredientsRequest(page);
      await page.goto(HOME_URL);

      await addIngredientToConstructor(page, firstBun);
      await page.getByRole('button', { name: ORDER_BUTTON_NAME }).click();

      await expect(page).toHaveURL(LOGIN_URL_PATTERN);
    });
  });
});
