import type { LessonDiagram } from '@/entities/curriculum/model'

function DiagramBody({ kind }: { kind: LessonDiagram }) {
  switch (kind) {
    case 'box-model':
      return (
        <div className="diagram-box diagram-margin">margin
          <div className="diagram-box diagram-border">border
            <div className="diagram-box diagram-padding">padding
              <div className="diagram-box diagram-content">content</div>
            </div>
          </div>
        </div>
      )
    case 'position':
      return <div className="diagram-position"><span>position: relative</span><strong>absolute</strong></div>
    case 'flex':
      return <><div className="diagram-axis">Главная ось →</div><div className="diagram-flex"><span>A</span><span>B</span><span>C</span></div></>
    case 'grid':
      return <div className="diagram-grid"><span>Шапка</span><span>Меню</span><span>Содержимое</span></div>
  }
}

export function LayoutDiagram({ kind, caption }: { kind: LessonDiagram; caption: string }) {
  return <figure className="layout-diagram"><div aria-hidden="true"><DiagramBody kind={kind} /></div><figcaption>{caption}</figcaption></figure>
}
