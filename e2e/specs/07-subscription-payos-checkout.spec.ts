import { test } from '@playwright/test';

test.describe('VietQR & PayOS Subscription Commercialization Flow', () => {
  test('subscription payment is out of MVP scope', () => {
    test.skip(true, 'Out of MVP scope: payment and subscription checkout is not part of the MVP release');
  });
});
