import {test} from 'node:test'
import assert from 'node:assert/strict'
import {samplePng} from '../src/seed.js'
import {readBytes, startShop} from './support.js'

test('staff can add a product and shoppers can load its picture', async t => {
  const shop = await startShop(t)
  const picture = samplePng(20, 4_000)
  const created = await shop.addProduct(picture)
  assert.equal(created.status, 201)
  const {id, name, price} = await created.json()
  assert.deepEqual({name, price}, {name: 'Field Pouch', price: 25})
  const image = await fetch(`${shop.base}/api/products/${id}/image`)
  assert.match(image.headers.get('content-type'), /^image\/png/)
  assert.ok((await readBytes(image)).equals(picture))
})

test('a customer can replace their avatar', async t => {
  const shop = await startShop(t)
  const url = `${shop.base}/api/users/${shop.user._id}/avatar`
  assert.equal((await fetch(url)).status, 404)
  for (const fill of [30, 31]) {
    const picture = samplePng(fill, 3_000)
    assert.equal((await shop.setAvatar(picture, 'image/webp')).status, 201)
    const response = await fetch(url)
    assert.match(response.headers.get('content-type'), /^image\/webp/)
    assert.ok((await readBytes(response)).equals(picture))
  }
})

test('the catalog lists the sample products and stored media is served', async t => {
  const shop = await startShop(t)
  const products = await (await fetch(`${shop.base}/api/products`)).json()
  assert.equal(products.length, 5)
  assert.ok(products.some(product => product.name === 'Harbor Tote' && product.price === 40))
  assert.equal((await fetch(`${shop.base}/media/storefront-banner`)).status, 200)
  assert.equal((await fetch(`${shop.base}/media/missing`)).status, 404)
})

test('incomplete products and unknown users are rejected', async t => {
  const shop = await startShop(t)
  const form = new FormData()
  form.set('name', 'No picture')
  form.set('price', '10')
  assert.equal((await fetch(`${shop.base}/api/products`, {method: 'POST', body: form})).status, 400)
  const avatar = new FormData()
  avatar.set('avatar', new Blob([samplePng(1, 100)], {type: 'image/png'}), 'upload')
  assert.equal((await fetch(`${shop.base}/api/users/unknown/avatar`, {method: 'POST', body: avatar})).status, 404)
})
