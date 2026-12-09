import { lazy } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import ErrorScreen from '@/pages/error-page/index'
import RootLayout from './RootLayout'

const Home = lazy(() => import('@/pages/Home/Home'))
const About = lazy(() => import('@/pages/About/About'))
const Projects = lazy(() => import('@/pages/Projects/Projects'))
const Skills = lazy(() => import('@/pages/Skills/Skills'))
const ContactPage = lazy(() => import('@/pages/Contact/Contact'))
const AdminPage = lazy(() => import('@/pages/Admin/Admin'))

export const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/about',
    element: <About />
  },
  {
    path: '/projects',
    element: <Projects />
  },
  {
    path: '/skills',
    element: <Skills />
  },
  {
    path: '/contact',
    element: <ContactPage />
  },
  {
    path: '/contacts',
    element: <ContactPage />
  },
  {
    path: '*',
    element: <ErrorScreen statusCode={404} message='Página não encontrada' />
  }
]

export const routeTree: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <ErrorScreen />,
    children: publicRoutes
  },
  {
    path: '/admin',
    element: <AdminPage />,
    errorElement: <ErrorScreen />
  }
]

export const router = createBrowserRouter(routeTree, {
  basename: import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'
})
