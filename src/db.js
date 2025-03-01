import {randomUUID} from 'node:crypto'

class Collection {
  #documents = new Map()

  insert(fields) {
    const document = {_id: randomUUID(), ...fields}
    this.#documents.set(document._id, document)
    return document
  }

  find() {
    return [...this.#documents.values()]
  }

  findById(id) {
    return this.#documents.get(id)
  }

  update(id, fields) {
    return Object.assign(this.#documents.get(id), fields)
  }
}

export function createDatabase() {
  return {products: new Collection(), users: new Collection()}
}
