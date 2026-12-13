import test from 'node:test'
import assert from 'node:assert/strict'
import { bookingDates, overlapQuery } from '../controllers/bookingController.js'

const now = new Date('2030-06-15T12:00:00Z')

test('rental ranges are UTC calendar dates and use exclusive endpoints', () => {
  const range = bookingDates('2030-06-15', '2030-06-17', now)
  assert.equal(+range.returnDate - +range.pickupDate, 172800000)
  assert.deepEqual(overlapQuery(range), {
    pickupDate: { $lt: range.returnDate },
    returnDate: { $gt: range.pickupDate }
  })
})

test('invalid, past, reversed, and same-day ranges are rejected', () => {
  for (const [pickup, dropoff] of [
    ['2030-02-31', '2030-07-01'],
    ['2030-06-14', '2030-06-15'],
    ['2030-06-17', '2030-06-16'],
    ['2030-06-17', '2030-06-17'],
    ['2030-06-17T12:00:00Z', '2030-06-18'],
    [null, '2030-06-18']
  ]) assert.throws(() => bookingDates(pickup, dropoff, now), { status: 400 })
})
