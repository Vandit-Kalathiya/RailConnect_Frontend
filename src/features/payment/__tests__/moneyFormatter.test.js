import test from 'node:test';
import assert from 'node:assert/strict';

import { formatMoney, paiseToRupees, rupeesToPaise } from '../utils/moneyFormatter.js';

test('Money Formatter: Formats INR currency correctly', () => {
  const formatted2480 = formatMoney(2480);
  assert.ok(formatted2480.includes('2,480'));
  assert.ok(formatted2480.includes('₹'));

  const formattedWithDecimals = formatMoney(2480.5);
  assert.ok(formattedWithDecimals.includes('2,480.50'));
});

test('Money Formatter: Handles edge cases safely without crash', () => {
  assert.equal(formatMoney(null), '₹0');
  assert.equal(formatMoney(undefined), '₹0');
  assert.equal(formatMoney('invalid'), '₹0');
  assert.ok(formatMoney(0).includes('0'));
});

test('Paise / Rupee Conversion: Minor units conversion accuracy', () => {
  assert.equal(rupeesToPaise(2480), 248000);
  assert.equal(rupeesToPaise(12.50), 1250);
  assert.equal(paiseToRupees(248000), 2480);
  assert.equal(paiseToRupees(1250), 12.5);
});
