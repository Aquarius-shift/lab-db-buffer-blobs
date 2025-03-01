export class ObjectStore {
  #objects = new Map()

  async put(key, body, contentType) {
    this.#objects.set(key, {body: Buffer.from(body), contentType})
  }

  async get(key) {
    return this.#objects.get(key)
  }

  async has(key) {
    return this.#objects.has(key)
  }

  get size() {
    return this.#objects.size
  }
}
