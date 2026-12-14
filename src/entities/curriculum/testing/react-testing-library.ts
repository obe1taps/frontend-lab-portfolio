import type { ReadyLesson } from '../model'
import { analysisExercise, markupSection, multiple, single } from '../material'

export const lesson: ReadyLesson = {
  id: 'react-testing-library', status: 'ready', order: 3, title: 'Интеграционные тесты в React Testing Library',
  description: 'Проверяйте доступное взаимодействие и переходы интерфейса между состояниями.',
  durationMinutes: 25, difficulty: 'basic', keywords: ['React Testing Library', 'RTL', 'render', 'screen', 'getByRole', 'queryByRole', 'findByRole', 'fireEvent', 'user-event'],
  objectives: ['Искать элементы по роли и доступному имени.', 'Проверять наблюдаемое поведение вместо внутреннего state.', 'Ожидать асинхронный результат подходящим запросом.'],
  sections: [
    markupSection('tsx', 'roles', 'Роли и имена вместо CSS-селекторов', 'Testing Library ориентирует тест на способы использования интерфейса. render отображает компонент в тестовой DOM-среде. screen.getByRole ищет элемент по роли и доступному имени. Такой тест сохраняется при изменении классов или структуры и заодно обнаруживает недостающую подпись.', [
      'Проверяем смысл кнопки', "import { render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\nit('даёт кнопку подтверждения', () => {\n  render(<button type=\"button\">Подтвердить</button>)\n  expect(screen.getByRole('button', { name: 'Подтвердить' })).toBeTruthy()\n})",
      'Тест видит нативную семантику кнопки и её имя.', 'CSS-классы могут поменяться без изменения результата.',
    ]),
    markupSection('tsx', 'behavior', 'Взаимодействие и внешний результат', 'Для простого вызова события есть fireEvent. Для более реалистичных цепочек ввода и клавиатуры Testing Library рекомендует отдельный пакет user-event. Тестируйте действие и видимое изменение, а не вызов внутренней функции setState. Сетевую границу можно подменить фиксированной зависимостью, сохранив настоящее взаимодействие внутри компонента.', [
      'Подтверждение после клика', "import { useState } from 'react'\nimport { fireEvent, render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\nfunction Confirmation() {\n  const [saved, setSaved] = useState(false)\n  return <><button onClick={() => setSaved(true)}>Сохранить</button>{saved && <p role=\"status\">Готово</p>}</>\n}\nit('показывает результат человеку', () => {\n  render(<Confirmation />)\n  fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }))\n  expect(screen.getByRole('status').textContent).toBe('Готово')\n})",
      'Клик запускается по доступной кнопке.', 'Проверяется видимый текст, а не механизм React-хука.',
    ]),
    markupSection('tsx', 'timing', 'Момент появления и отсутствие', 'getBy... ожидает существование сейчас и бросает ошибку при отсутствии. queryBy... возвращает null при отсутствии и удобен для отрицательных утверждений. findBy... ждёт, когда появится подходящий элемент, и тоже проверяет уникальность. Не добавляйте произвольные задержки вместо ожидания результата.', [
      'Ожидаем асинхронную загрузку', "import { useEffect, useState } from 'react'\nimport { render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\nfunction Profile({ load }: { load: () => Promise<string> }) {\n  const [name, setName] = useState<string>()\n  useEffect(() => { void load().then(setName) }, [load])\n  return name ? <h1>{name}</h1> : <p>Загрузка</p>\n}\nit('показывает имя после ответа', async () => {\n  render(<Profile load={() => Promise.resolve('Лена')} />)\n  expect(await screen.findByRole('heading', { name: 'Лена' })).toBeTruthy()\n})",
      'Интерфейс сначала показывает загрузку.', 'findByRole дожидается появления доступного заголовка.',
    ]),
  ],
  mistakes: [{ title: 'Искать по нестабильному CSS-классу', explanation: 'Используйте роль, доступное имя или подходящий текст. test id пригодится, когда семантического пути нет.' }, { title: 'Ожидать getByRole при асинхронном появлении', explanation: 'Используйте findByRole и await, если элемент должен появиться после работы очереди.' }],
  cheatSheet: ['render и screen работают с тестовой DOM.', 'getBy — сейчас, queryBy — проверка отсутствия, findBy — ожидание.', 'Проверяйте видимый итог действия.', 'Сеть можно подменять на границе, а UI проверять целиком.'],
  questions: [
    single('role', 'Как найти кнопку «Сохранить»?', ['getByRole с name', 'Выбрать случайный div', 'Читать state компонента'], 0, 'Роль и имя совпадают с тем, как воспринимается действие.'),
    single('absent', 'Какой запрос подходит для проверки отсутствия элемента?', ['queryByRole', 'getByRole без try', 'findByRole без await'], 0, 'queryBy возвращает null при отсутствии.'),
    multiple('real', 'Что означает проверяемое поведение?', ['Видимый результат клика', 'Доступное имя поля', 'Точное имя внутренней переменной state'], [0, 1], 'Внутреннее имя не относится к наблюдаемому интерфейсу.'),
    single('wait', 'Как дождаться заголовка после ответа?', ['await findByRole', 'getByRole перед рендером', 'Ждать случайное время'], 0, 'Асинхронный запрос ждёт появление результата.'),
    single('event', 'Для сложной последовательности клавиш какой подход предпочтительнее?', ['user-event поверх Testing Library', 'ручная подмена DOM без действий', 'CSS pseudo-class вместо теста'], 0, 'user-event моделирует больше связанных событий взаимодействия.'),
  ],
  interview: [{ question: 'Почему Testing Library рекомендует getByRole?', answer: 'Поиск связан с доступной семантикой и делает тест менее зависимым от случайных классов и структуры.' }, { question: 'Чем findBy отличается от queryBy?', answer: 'findBy асинхронно ждёт появления или падает при тайм-ауте. queryBy сразу возвращает элемент или null.' }],
  sources: [{ label: 'Testing Library · React introduction', url: 'https://testing-library.com/docs/react-testing-library/intro/' }, { label: 'Testing Library · About Queries', url: 'https://testing-library.com/docs/queries/about/' }],
  related: [{ moduleId: 'testing', lessonId: 'mocks-async' }, { moduleId: 'react', lessonId: 'state-events' }],
}
export const tasks = [
  analysisExercise('rtl-find-save', 'Поиск кнопки по имени', 'beginner', 'Напишите тест, который находит доступную кнопку «Сохранить», не используя CSS-класс.', ['Роль и имя опираются на публичный интерфейс.'], 'getByRole проверяет наличие доступного элемента.', { language: 'tsx', code: "import { render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\nit('показывает сохранение', () => {\n  render(<button>Сохранить</button>)\n  expect(screen.getByRole('button', { name: 'Сохранить' })).toBeTruthy()\n})" }),
  analysisExercise('rtl-check-missing', 'Нет сообщения до отправки', 'basic', 'Проверьте, что в первоначальном состоянии формы ещё нет status-сообщения.', ['Проверка должна возвращать null при отсутствии.'], 'Для отрицательного утверждения используйте queryByRole.', { language: 'tsx', code: "import { render, screen } from '@testing-library/react'\nimport { expect, it } from 'vitest'\nit('до отправки нет статуса', () => {\n  render(<form><button type=\"submit\">Отправить</button></form>)\n  expect(screen.queryByRole('status')).toBeNull()\n})" }),
  analysisExercise('rtl-async-empty', 'Асинхронный ответ меняет экран', 'challenge', 'Тест ожидает пустое состояние после ответа, но getByText вызывается сразу после клика. Объясните исправление без sleep.', ['Есть ожидание наблюдаемого результата.'], 'Подайте управляемый ответ и дождитесь await screen.findByText соответствующего сообщения. Это привязывает тест к результату, а не времени работы машины.'),
]
