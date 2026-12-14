import type { TaskCase } from './model'
import type { PlaygroundFiles } from './playground-files'

export interface PlaygroundCheck extends TaskCase {
  label: string
  expected: string
  width: number
  inspect: (document: Document) => { passed: boolean; actual: string }
}

export interface PlaygroundTask {
  starter: PlaygroundFiles
  fixture?: string
  checks: readonly PlaygroundCheck[]
  manual?: readonly string[]
}

export type Observation = readonly [passed: boolean, actual: string | number]

export function check(label: string, expected: string, inspect: (document: Document) => Observation, width = 960): PlaygroundCheck {
  return {
    label, expected, width, inputs: { 'Ширина, px': width },
    inspect(document) {
      const [passed, actual] = inspect(document)
      return { passed, actual: String(actual).slice(0, 500) }
    },
  }
}

export const markup = (checks: readonly PlaygroundCheck[], manual?: readonly string[]): PlaygroundTask =>
  ({ starter: { 'index.html': '<!-- Напишите разметку здесь. -->' }, checks, manual })
export const styles = (fixture: string, checks: readonly PlaygroundCheck[], manual?: readonly string[]): PlaygroundTask =>
  ({ starter: { 'styles.css': '/* Напишите стили здесь. */' }, fixture, checks, manual })

export const text = (element: Element | null | undefined) => element?.textContent?.trim().replace(/\s+/g, ' ') ?? ''
export const style = (element: Element) => element.ownerDocument.defaultView!.getComputedStyle(element)
export const rect = (element: Element) => element.getBoundingClientRect()
export const px = (value: string) => Number.parseFloat(value)
export const near = (actual: number, expected: number) => Math.abs(actual - expected) <= 1
export const missing: Observation = [false, 'Элементы не найдены']

export function exists(label: string, selector: string) {
  return check(label, 'Элемент присутствует', (doc) => {
    const elements = doc.querySelectorAll(selector)
    return [elements.length > 0, `Найдено: ${elements.length}`]
  })
}

export function computed(label: string, selector: string, property: string, expected: string) {
  return check(label, expected, (doc) => {
    const element = doc.querySelector(selector)
    if (!element) return missing
    const value = style(element).getPropertyValue(property)
    return [value === expected, value || 'Свойство отсутствует']
  })
}

export function description(element: Element) {
  const owner = element.ownerDocument
  const referenced = element.getAttribute('aria-labelledby')?.trim().split(/\s+/)
    .map((id) => text(owner.getElementById(id))).filter(Boolean).join(' ')
  return referenced || element.getAttribute('aria-label')?.trim() || text(element)
}

export function inputName(input: HTMLInputElement) {
  return description(input) || [...(input.labels ?? [])].map(text).filter(Boolean).join(' ')
}

export function layout(label: string, expected: string, fixtureSelector: string, inspect: (root: Element, children: DOMRect[]) => Observation, width = 960) {
  return check(label, expected, (doc) => {
    const root = doc.querySelector(fixtureSelector)
    return root ? inspect(root, Array.from(root.children, rect)) : missing
  }, width)
}
