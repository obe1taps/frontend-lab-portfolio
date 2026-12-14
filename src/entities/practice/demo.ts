import type { PracticeTask as StudyTask } from './model'

export const demoWorkbenchTask: StudyTask = {
  id: 'sum-numbers', title: 'Сумма элементов массива', difficulty: 'beginner',
  description: 'Напишите функцию sumNumbers, которая принимает массив чисел и возвращает сумму его элементов. Для пустого массива верните 0.',
  moduleId: 'javascript-basics', lessonId: 'arrays',
  entry: 'sumNumbers(numbers)',
  preserveInputs: true,
  criteria: ['Пустой массив даёт 0.', 'Функция учитывает отрицательные числа и сохраняет исходный массив.'],
  starter: 'function sumNumbers(numbers) {\n  // Напишите решение\n}',
  solution: 'function sumNumbers(numbers) {\n  return numbers.reduce((sum, value) => sum + value, 0)\n}',
  explanation: 'Начальное значение 0 позволяет обработать пустой массив тем же кодом.',
  cases: [
    { inputs: { numbers: [2, 5, -1] }, expected: 6 },
    { inputs: { numbers: [] }, expected: 0 },
    { inputs: { numbers: [-8, -1] }, expected: -9 },
  ],
}
