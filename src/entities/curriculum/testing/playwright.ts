import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'playwright', status: 'ready', order: 4, title: 'Playwright, E2E и устойчивые проверки',
  description: 'Проверяйте реальные пользовательские сценарии, изоляцию и работу на маленьком экране.',
  durationMinutes: 26, difficulty: 'challenge', keywords: ['Playwright', 'E2E', 'browser', 'locator', 'auto-waiting', 'trace', 'flaky', 'тестирование', 'viewport'],
  objectives: ['Проверять сценарий в настоящем браузере.', 'Использовать локаторы и ожидания состояния.', 'Диагностировать нестабильность через trace.'],
  sections: [
    markupSection('typescript', 'user-flow', 'Сценарий глазами пользователя', 'Playwright запускает браузер и позволяет открыть URL, выполнить действия и проверить итог. В E2E выбирайте короткие ценные маршруты, например поиск урока и сохранение темы. Проверки по роли и имени переживают изменения классов. Поведение cookie, навигации, истории и разных областей экрана проверяется ближе к реальности, чем в jsdom.', [
      'Из каталога в программу', "import { expect, test } from '@playwright/test'\ntest('открывает программу через навигацию', async ({ page }) => {\n  await page.goto('/')\n  await page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Программа' }).click()\n  await expect(page).toHaveURL(/\\/learn$/)\n  await expect(page.getByRole('heading', { name: 'Программа обучения' })).toBeVisible()\n})",
      'Для относительных путей в конфигурации нужен baseURL.', 'Проверяем одновременно навигацию и доступное содержимое.',
    ]),
    markupSection('typescript', 'awaiting', 'Локаторы, автоматическое ожидание и изоляция', 'Локатор связан с запросом к странице и находит актуальный элемент. Playwright ждёт необходимые условия действия, а web-first assertions повторяют проверку до результата или тайм-аута. Не заменяйте их задержками. Каждый тест должен иметь собственные данные. Критические исходы запросов можно моделировать в этом сценарии через route, сохранив взаимодействие браузера и приложения.', [
      'Ожидаем состояние после переключения', "import { expect, test } from '@playwright/test'\ntest('переключает тему', async ({ page }) => {\n  await page.goto('/')\n  await page.getByRole('button', { name: 'Включить светлую тему' }).click()\n  await expect(page.getByRole('button', { name: 'Включить тёмную тему' })).toBeVisible()\n})",
      'Вместо sleep ожидается кнопка следующего состояния.', 'Сценарий опирается на чистый браузерный контекст.',
    ]),
    markupSection('typescript', 'debug', 'Ориентация на размеры и trace', 'На телефоне проверьте не только видимость текста, но и путь к нему через мобильную навигацию, доступность элементов и отсутствие общего горизонтального скролла. Для нестабильного теста изучите trace, сетевые события и скриншоты. Случайные совпадения обычно проявляются при повторе или параллельном запуске.', [
      'Видимое меню на узком экране', "import { expect, test } from '@playwright/test'\ntest.use({ viewport: { width: 390, height: 844 } })\ntest('показывает мобильную навигацию', async ({ page }) => {\n  await page.goto('/')\n  await expect(page.getByRole('navigation', { name: 'Мобильная навигация' })).toBeVisible()\n})",
      'Тест моделирует узкий viewport.', 'Проверка ищет реальную навигацию пользователя, а не скрытый DOM.',
    ]),
  ],
  mistakes: [{ title: 'Лечить нестабильность длинным sleep', explanation: 'Длительность среды меняется. Дождитесь видимого результата, ответа или соответствующего состояния.' }, { title: 'Делить состояние между сценариями', explanation: 'Самостоятельные тесты проще запускать в любом порядке и параллельно. Создавайте данные для каждого сценария.' }],
  cheatSheet: ['E2E — результат пользователя в браузере.', 'Локаторы описывают доступные элементы.', 'Используйте ожидающие assertions вместо пауз.', 'Trace помогает восстановить ход нестабильного сценария.'],
  questions: [
    single('browser', 'Что отличает типичный Playwright E2E от теста DOM под jsdom?', ['Настоящий браузер и навигация', 'Отсутствие ожиданий', 'Использование только CSS'], 0, 'Тест запускает браузерную систему и действия пользователя.'),
    single('await', 'Что лучше паузы перед проверкой заголовка?', ['await expect(locator).toBeVisible()', 'Ожидать на глаз', 'Повторно открыть URL', 'Отменить все assertions'], 0, 'Проверка дожидается наблюдаемого состояния.'),
    multiple('trace', 'Что помогает разобраться с нестабильным тестом?', ['Trace', 'Запросы и скриншоты', 'Увеличение числа случайных таймеров'], [0, 1], 'Наблюдаемые следы помогают найти последовательность событий.'),
    single('isolation', 'Почему тесты должны готовить собственные данные?', ['Чтобы результат не зависел от порядка', 'Чтобы браузер не показывал HTML', 'Чтобы в CSS не было классов'], 0, 'Изоляция упрощает повтор и параллелизм.'),
    single('viewport', 'Что кроме текста важно на 390 px?', ['Мобильная навигация и отсутствие перекрытий', 'Длина package-lock', 'Только z-index любого элемента'], 0, 'На телефоне пользователь должен добраться до нужного действия.'),
  ],
  interview: [{ question: 'Почему тесты по ролям устойчивее CSS-селекторов?', answer: 'Роль и имя описывают пользовательский контракт. Рефакторинг классов не требует переписывать тест, если поведение прежнее.' }, { question: 'Как искать причину flaky-теста?', answer: 'Воспроизвести сценарий, открыть trace и сеть, проверить ожидания и независимость тестовых данных.' }],
  sources: [{ label: 'Playwright · Best Practices', url: 'https://playwright.dev/docs/best-practices' }, { label: 'Playwright · Locators', url: 'https://playwright.dev/docs/locators' }],
  related: [{ moduleId: 'testing', lessonId: 'react-testing-library' }, { moduleId: 'git-tools', lessonId: 'github-ci' }],
}
export const tasks = [
  analysisExercise('pw-open-lesson', 'Проверка прямого адреса урока', 'beginner', 'Напишите E2E-проверку, что подробная страница урока открывается по прямому адресу и имеет заголовок.', ['Проверено видимое состояние, а не только код ответа.'], 'Один переход проверяет обработку маршрута и содержимое.', { language: 'typescript', code: "import { expect, test } from '@playwright/test'\ntest('прямой адрес', async ({ page }) => {\n  await page.goto('/learn/javascript-basics/arrays')\n  await expect(page.getByRole('heading', { level: 1, name: 'Массивы и работа с элементами' })).toBeVisible()\n})" }),
  analysisExercise('pw-mobile-layout', 'Мобильная навигация', 'basic', 'Напишите проверку открытия нижнего меню при ширине 390 px. Ищите кнопку по имени и проверьте пункт тестирования.', ['Используется viewport и наблюдаемый пункт меню.'], 'При открытии меню доступны его элементы, что проверяется через semantic locator.', { language: 'typescript', code: "import { expect, test } from '@playwright/test'\ntest.use({ viewport: { width: 390, height: 844 } })\ntest('открывает дополнительные пункты', async ({ page }) => {\n  await page.goto('/')\n  await page.getByRole('button', { name: 'Ещё', exact: true }).click()\n  await expect(page.getByRole('link', { name: 'Тесты', exact: true })).toBeVisible()\n})" }),
  analysisExercise('pw-stabilize', 'Зависимость от случайной задержки', 'challenge', 'Тест нажимает «Сохранить», ждёт 500 мс и проверяет статус. В CI иногда статус не успевает появиться. Как сделать ожидание устойчивым?', ['Есть ожидание результата, а не увеличение sleep.'], 'Дождитесь сообщения через await expect(locator).toBeVisible(). Если ожидание всё равно не выполняется, откройте trace и проверьте ожидаемый сетевой исход и данные сценария.'),
]
