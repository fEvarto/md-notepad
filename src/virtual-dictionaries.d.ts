declare module 'virtual:dictionary/*' {
  interface BundledDictionary {
    aff: string
    dic: string
  }

  const dictionary: BundledDictionary
  export default dictionary
}
