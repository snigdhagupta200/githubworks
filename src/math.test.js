import { test } from 'node:test';
import assert from 'node:assert/strict';
import { add, subtract, multiply, divide } from './math.js';

test('addition works correctly', () => {
  assert.strictEqual(add(2, 3), 5);
  assert.strictEqual(add(-1, 1), 0);
  assert.strictEqual(add(0, 0), 0);
});

test('subtraction works correctly', () => {
  assert.strictEqual(subtract(5, 2), 3);
  assert.strictEqual(subtract(1, 10), -9);
});

test('multiplication works correctly', () => {
  assert.strictEqual(multiply(4, 3), 12);
  assert.strictEqual(multiply(-2, 5), -10);
  assert.strictEqual(multiply(5, 0), 0);
});

test('division works correctly', () => {
  assert.strictEqual(divide(10, 2), 5);
  assert.strictEqual(divide(-9, 3), -3);
});

test('division by zero throws error', () => {
  assert.throws(() => divide(10, 0), /Cannot divide by zero!/);
});
