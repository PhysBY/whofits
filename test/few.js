// A few people that the tests know well, so that new people never break a test.
import { loadPeople } from '../lib/load.js'

export const FEW = ['gb/sian-rees-jones', 'id/suryani', 'in/s-karthikeyan', 'is/thorunn-bjornsdottir', 'jp/kobayashi-yo', 'kr/o-jiho', 'us/emily-carter']
export const few = loadPeople().filter((person) => FEW.includes(person.id))
