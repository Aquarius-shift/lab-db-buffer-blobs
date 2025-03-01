const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const names = ['Harbor Tote', 'Ridge Backpack', 'Meadow Satchel', 'Metro Sling', 'Summit Duffel']

export function samplePng(fill, byteSize = 1_500_000) {
  return Buffer.concat([signature, Buffer.alloc(byteSize - signature.length, fill)])
}

export async function seed(db, objectStore) {
  await objectStore.put('storefront-banner', samplePng(99, 2_000), 'image/png')
  for (const [index, name] of names.entries()) {
    db.products.insert({name, price: 40 + index * 15, image: samplePng(index + 1), imageType: 'image/png'})
  }
  return db.users.insert({name: 'Robin Vale'})
}
