import {createApp} from './app.js'
import {createDatabase} from './db.js'
import {ObjectStore} from './object-store.js'
import {seed} from './seed.js'

const db = createDatabase()
const objectStore = new ObjectStore()
const user = await seed(db, objectStore)

createApp({db, objectStore}).listen(3102, '127.0.0.1', () => {
  console.log('http://127.0.0.1:3102')
  console.log(`Sample user: ${user._id}`)
})
