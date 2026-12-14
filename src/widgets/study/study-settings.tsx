import { modules } from '@/entities/curriculum/catalog'
import { useProgress } from '@/entities/learning-progress/model'
import { availableMinutes, studyPreferences, type StudyMinutes, type StudyPreferences } from '@/entities/learning-progress/study-state'

export function StudySettings() {
  const settings = useProgress(({ record }) => studyPreferences(record.study))
  const save = useProgress(({ saveStudy }) => saveStudy)
  function update(patch: Partial<StudyPreferences>) {
    save({ kind: 'preferences', settings: { ...settings, ...patch } })
  }
  return <section className="surface article-panel personal-study">
    <h2>Настройки обучения</h2>
    <div className="personal-filters">
      <label className="personal-control">Ежедневное время <select value={settings.minutes} onChange={(e) => update({ minutes: Number(e.target.value) as StudyMinutes })}>
        {availableMinutes.map((x) => <option key={x} value={x}>{x} мин</option>)}
      </select></label>
      <label className="personal-control">Максимум вопросов <select value={settings.maxQuestions} onChange={(e) => update({ maxQuestions: Number(e.target.value) })}>
        {Array.from({ length: 25 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
      </select></label>
      <label className="personal-control">Максимум задач <select value={settings.maxTasks} onChange={(e) => update({ maxTasks: Number(e.target.value) })}>
        {Array.from({ length: 8 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
      </select></label>
      <label className="personal-control">Доля нового материала <select value={settings.newMaterial} onChange={(e) => update({ newMaterial: Number(e.target.value) })}>
        {[0, 20, 40, 60, 80, 100].map((x) => <option key={x} value={x}>{x}%</option>)}
      </select></label>
    </div>
    <label className="personal-check"><input type="checkbox" checked={settings.spaced} onChange={(e) => update({ spaced: e.target.checked })} /> Предлагать интервальные повторения</label>
    <fieldset><legend>Приоритетные модули</legend>
      <div className="personal-filters">{modules.map((module) => <label className="personal-check" key={module.id}>
        <input type="checkbox" checked={settings.priorityModules.includes(module.id)} onChange={(e) => update({
          priorityModules: e.target.checked ? [...settings.priorityModules, module.id] : settings.priorityModules.filter((id) => id !== module.id),
        })} /> {module.title}
      </label>)}</div>
    </fieldset>
    <p className="study-muted">Параметры применяются к новым планам. Уже начатый план сохраняет выбранные пункты.</p>
  </section>
}
