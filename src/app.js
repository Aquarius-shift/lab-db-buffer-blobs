import express from 'express'
import multer from 'multer'

const upload = multer({storage: multer.memoryStorage()})

export function createApp({db, objectStore}) {
  const app = express()

  app.get('/api/products', (req, res) => {
    res.json(db.products.find())
  })

  app.post('/api/products', upload.single('image'), async (req, res) => {
    const {name} = req.body ?? {}
    const price = Number(req.body?.price)
    if (!name || !(price > 0) || !req.file) {
      return res.status(400).json({error: 'name, price and image are required'})
    }
    const product = db.products.insert({name, price, image: req.file.buffer, imageType: req.file.mimetype})
    res.status(201).json({id: product._id, name, price})
  })

  app.get('/api/products/:id/image', async (req, res) => {
    const product = db.products.findById(req.params.id)
    if (!product) return res.status(404).json({error: 'Image not found'})
    res.type(product.imageType).send(product.image)
  })

  app.post('/api/users/:id/avatar', upload.single('avatar'), async (req, res) => {
    const user = db.users.findById(req.params.id)
    if (!user) return res.status(404).json({error: 'User not found'})
    if (!req.file) return res.status(400).json({error: 'avatar is required'})
    db.users.update(user._id, {avatar: req.file.buffer, avatarType: req.file.mimetype})
    res.status(201).json({id: user._id, name: user.name})
  })

  app.get('/api/users/:id/avatar', async (req, res) => {
    const user = db.users.findById(req.params.id)
    if (!user?.avatar) return res.status(404).json({error: 'Avatar not found'})
    res.type(user.avatarType).send(user.avatar)
  })

  app.get('/media/:key', async (req, res) => {
    const object = await objectStore.get(req.params.key)
    if (!object) return res.status(404).json({error: 'Object not found'})
    res.type(object.contentType).send(object.body)
  })

  return app
}
