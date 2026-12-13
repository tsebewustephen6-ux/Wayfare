import test from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import app from '../server.js'

test('Express health, missing configuration, and unknown route responses', async () => {
  delete process.env.MONGODB_URI
  const server = app.listen(0)
  try {
    const base = 'http://localhost:' + server.address().port
    const health = await fetch(base)
    assert.equal(health.status, 200)
    assert.equal(await health.text(), 'Server is running')
    const cars = await fetch(base + '/api/user/cars')
    assert.equal(cars.status, 503)
    assert.match((await cars.json()).message, /MONGODB_URI/)
    assert.equal((await fetch(base + '/absent')).status, 404)
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('bcrypt hashing and JWT subject round-trip', async () => {
  const hash = await bcrypt.hash('local-test-password', 4)
  assert.equal(await bcrypt.compare('local-test-password', hash), true)
  assert.equal(await bcrypt.compare('different-password', hash), false)
  const secret = 'local-test-only-secret-not-used-by-the-app'
  const token = jwt.sign({ sub: 'test-subject' }, secret, { expiresIn: '1m' })
  assert.equal(jwt.verify(token, secret, { algorithms: ['HS256'] }).sub, 'test-subject')
})
