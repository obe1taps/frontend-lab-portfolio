import { redirect, type RouteObject } from 'react-router'
import { paths } from '@/shared/config/paths'
import { selectGuestTab, workspaceDestination } from '@/shared/config/workspace'
import { LoadingPage } from './loading-page'

export const routes: RouteObject[] = [{
  HydrateFallback: LoadingPage,
  children: [
    { path: paths.publicHome, lazy: async () => ({ Component: (await import('@/pages/public/landing')).LandingPage }) },
    { path: paths.privacy, lazy: async () => ({ Component: (await import('@/pages/public/landing')).DataPage }) },
    { path: paths.demo, loader: ({ request }) => {
      selectGuestTab(true)
      return redirect(workspaceDestination(new URL(request.url).searchParams.get('to')))
    } },
    { path: paths.login, lazy: async () => ({ Component: (await import('./auth-routes')).LoginPage }) },
    { path: paths.register, lazy: async () => ({ Component: (await import('./auth-routes')).RegistrationPage }) },
    { path: paths.confirmEmail, lazy: async () => ({ Component: (await import('./auth-routes')).ConfirmEmailPage }) },
    { path: paths.forgotPassword, lazy: async () => ({ Component: (await import('./auth-routes')).ForgotPasswordPage }) },
    { path: paths.resetPassword, lazy: async () => ({ Component: (await import('./auth-routes')).ResetPasswordPage }) },
    {
      lazy: async () => ({ Component: (await import('./account-gate')).WorkspaceGate }),
      children: [{
        lazy: async () => ({ Component: (await import('./workspace-layout')).AppShell }),
        children: [
          { path: paths.home, handle: 'Обзор', lazy: async () => ({ Component: (await import('@/pages/home/page')).HomePage }) },
          { path: paths.learn, handle: 'Программа', lazy: async () => ({ Component: (await import('@/pages/learn/pages')).LearnPage }) },
          { path: paths.module(':moduleId'), handle: 'Модуль', lazy: async () => ({ Component: (await import('@/pages/learn/pages')).ModulePage }) },
          { path: paths.lesson(':moduleId', ':lessonId'), handle: 'Урок', lazy: async () => ({ Component: (await import('@/pages/learn/pages')).LessonPage }) },
          { path: paths.practice, handle: 'Практика', lazy: async () => ({ Component: (await import('@/pages/practice/pages')).PracticePage }) },
          { path: paths.task(':taskId'), handle: 'Задача', lazy: async () => ({ Component: (await import('@/pages/practice/pages')).TaskPage }) },
          { path: paths.quiz, handle: 'Тесты', lazy: async () => ({ Component: (await import('@/pages/sections/pages')).QuizPage }) },
          { path: paths.review, handle: 'Повторение', lazy: async () => ({ Component: (await import('@/pages/review/page')).ReviewPage }) },
          { path: paths.interview, handle: 'Собеседования', lazy: async () => ({ Component: (await import('@/pages/interview/page')).InterviewLayout }), children: [
            { index: true, handle: 'Собеседования', lazy: async () => ({ Component: (await import('@/pages/interview/page')).InterviewPage }) },
            { path: 'setup', handle: 'Настройка интервью', lazy: async () => ({ Component: (await import('@/pages/interview/setup')).InterviewSetup }) },
            { path: 'session/:id', handle: 'Собеседование', lazy: async () => ({ Component: (await import('@/pages/interview/workflow')).InterviewSessionPage }) },
            { path: 'results/:id', handle: 'Разбор собеседования', lazy: async () => ({ Component: (await import('@/pages/interview/workflow')).InterviewResultsPage }) },
          ] },
          { path: paths.progress, handle: 'Прогресс', lazy: async () => ({ Component: (await import('@/pages/sections/pages')).ProgressPage }) },
          { path: paths.bookmarks, handle: 'Избранное', lazy: async () => ({ Component: (await import('@/pages/sections/pages')).BookmarksPage }) },
          { path: paths.settings, handle: 'Настройки', lazy: async () => ({ Component: (await import('@/pages/sections/pages')).SettingsPage }) },
          { path: '*', handle: 'Страница не найдена', lazy: async () => ({ Component: (await import('@/shared/ui/missing-page')).MissingPage }) },
        ],
      }],
    },
  ],
}]
