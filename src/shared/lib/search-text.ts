export function searchText(value: string) {
  return value.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е')
}
