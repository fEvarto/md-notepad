declare module 'nspell' {
  interface HunspellDictionary {
    aff: string
    dic: string
  }

  interface NSpell {
    correct(word: string): boolean
    suggest(word: string, limit?: number): string[]
    add(word: string): NSpell
    remove(word: string): NSpell
  }

  function nspell(aff: string, dic: string): NSpell
  function nspell(dictionary: HunspellDictionary): NSpell

  export default nspell
  export type { HunspellDictionary, NSpell }
}
