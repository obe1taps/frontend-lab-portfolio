import { CircleCheck, CircleX } from 'lucide-react'
import { Toaster } from 'sonner'
import { practiceToasterId } from '@/features/practice/check-toast'
import { useTheme } from '@/features/theme/model'

export function PracticeToaster() {
  const theme = useTheme((state) => state.theme)
  return <Toaster id={practiceToasterId} className="practice-toaster" theme={theme} position="top-right"
    offset={{ top: 16, right: 16 }} mobileOffset={{ top: 8, right: 8, left: 8 }}
    visibleToasts={1} closeButton toastOptions={{ closeButtonAriaLabel: 'Закрыть уведомление' }}
    containerAriaLabel="Уведомления о проверке"
    icons={{ success: <CircleCheck size={18} aria-hidden="true" />, error: <CircleX size={18} aria-hidden="true" /> }}
  />
}
