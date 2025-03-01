import {createApp} from '../src/app.js'
import {createDatabase} from '../src/db.js'
import {ObjectStore} from '../src/object-store.js'
import {seed} from '../src/seed.js'

export async function startShop(t) {
  const db = createDatabase()
  const objectStore = new ObjectStore()
  const user = await seed(db, objectStore)
  const server = createApp({db, objectStore}).listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  const base = `http://127.0.0.1:${server.address().port}`
  const send = (path, field, bytes, type, fields = {}) => {
    const form = new FormData()
    for (const [key, value] of Object.entries(fields)) form.set(key, value)
    form.set(field, new Blob([bytes], {type}), 'upload')
    return fetch(base + path, {method: 'POST', body: form})
  }
  return {
    base, db, objectStore, user,
    addProduct: (bytes, type = 'image/png') =>
      send('/api/products', 'image', bytes, type, {name: 'Field Pouch', price: '25'}),
    setAvatar: (bytes, type = 'image/png') => send(`/api/users/${user._id}/avatar`, 'avatar', bytes, type)
  }
}

export const readBytes = async response => Buffer.from(await response.arrayBuffer())
