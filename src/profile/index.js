export const hats = [
  { id: 'linen', name: 'Льняная', price: 5, protection: 0.05 },
  { id: 'felt', name: 'Войлочная', price: 15, protection: 0.15 },
  { id: 'wool', name: 'Шерстяная', price: 30, protection: 0.25 },
]

export const items = [
  { id: 'water', name: 'Вода', price: 3, target: 'player', amount: -15 },
  { id: 'steam', name: 'Пар', price: 3, target: 'boss', amount: 8 },
]

export const bundle = {
  id: 'bundle', name: 'Банный набор', price: 9, contents: { water: 2, steam: 2 },
}

export function createProfile() {
  return { coins: 10, owned: [], hat: null, stock: { water: 1, steam: 1 } }
}

export function buy(profile, id) {
  const hat = hats.find(hat => hat.id === id)
  if (hat) {
    if (!profile.owned.includes(id)) {
      if (profile.coins < hat.price) return false
      profile.coins -= hat.price
      profile.owned.push(id)
    }
    profile.hat = id
    return true
  }

  const item = id === bundle.id ? bundle : items.find(item => item.id === id)
  if (!item || profile.coins < item.price) return false

  profile.coins -= item.price
  if (item === bundle) {
    profile.stock.water += bundle.contents.water
    profile.stock.steam += bundle.contents.steam
  } else {
    profile.stock[id]++
  }
  return true
}

export function useItem(profile, id) {
  const item = items.find(item => item.id === id)
  if (!item || !profile.stock[id]) return null

  profile.stock[id]--
  return { target: item.target, amount: item.amount }
}

export function reward(profile, result) {
  const coins = result === 'victory' ? 24 : result === 'defeat' ? 9 : 0
  profile.coins += coins
  return coins
}
