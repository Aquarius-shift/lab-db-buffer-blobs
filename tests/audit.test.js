import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {samplePng} from '../src/seed.js'
import {readBytes, startShop} from './support.js'

const limit = 2 * 1024 * 1024

test('#201 database records stay small', async t => {
  const shop = await startShop(t)
  const picture = samplePng(40, 60_000)
  const portrait = samplePng(41, 50_000)
  const created = await shop.addProduct(picture, 'image/jpeg')
  assert.equal(created.status, 201)
  const {id} = await created.json()
  assert.equal((await shop.setAvatar(portrait)).status, 201)

  const oversized = [...shop.db.products.find(), ...shop.db.users.find()]
    .filter(document => JSON.stringify(document).length > 2_000)
    .map(document => document.name)
  assert.deepEqual(oversized, [], 'records larger than 2 KB')

  const saved = [
    [shop.db.products.findById(id).image, picture, 'image/jpeg'],
    [shop.db.users.findById(shop.user._id).avatar, portrait, 'image/png']
  ]
  for (const [details, bytes, contentType] of saved) {
    const {storageKey, ...metadata} = details
    assert.deepEqual(metadata, {
      contentType, byteSize: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex')
    })
    const object = await shop.objectStore.get(storageKey)
    assert.ok(object?.body.equals(bytes), 'the stored object matches the upload')
  }
})

test('#202 the catalog response is light and keeps its pictures', async t => {
  const shop = await startShop(t)
  const body = await readBytes(await fetch(`${shop.base}/api/products`))
  assert.ok(body.length < 50 * 1024, `catalog response is ${body.length} bytes`)
  const products = JSON.parse(body)
  assert.equal(products.length, 5)
  for (const product of products) {
    assert.equal(typeof product.imageUrl, 'string')
    const image = await fetch(new URL(product.imageUrl, shop.base))
    assert.equal(image.status, 200)
    assert.match(image.headers.get('content-type'), /^image\/png/)
    assert.equal((await readBytes(image)).length, 1_500_000)
  }
})

test('#203 upload rules and repeat uploads', async t => {
  const shop = await startShop(t)
  for (const upload of [shop.addProduct, shop.setAvatar]) {
    for (const type of ['text/plain', 'image/svg+xml']) {
      const {status} = await upload(Buffer.from('<svg/>'), type)
      assert.ok([400, 415].includes(status), `${type} upload returned ${status}`)
    }
    assert.equal((await upload(samplePng(50, limit + 1))).status, 413)
  }
  assert.equal(shop.db.products.find().length, 5, 'rejected uploads create no products')
  assert.equal((await shop.addProduct(samplePng(51, limit))).status, 201, 'the limit itself is allowed')

  const before = shop.objectStore.size
  const picture = samplePng(52, 5_000)
  for (let i = 0; i < 2; i++) assert.equal((await shop.addProduct(picture)).status, 201)
  assert.equal((await shop.setAvatar(picture)).status, 201)
  assert.equal(shop.objectStore.size - before, 1, 'one stored object for one distinct picture')
})
