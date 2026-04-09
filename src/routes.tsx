import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import HomePage from './pages/index';

// Fallback 404 page
const NotFoundPage = lazy(() => import('./pages/_404'));

const JourneyPage = lazy(() => import('./pages/journey'));
const ChatPage = lazy(() => import('./pages/chat'));
const NearbyCare = lazy(() => import('./pages/nearby-care'));
const PregnancyGuide = lazy(() => import('./pages/pregnancy-guide'));
const DashboardPage = lazy(() => import('./pages/dashboard'));
const CalendarPage = lazy(() => import('./pages/calendar'));

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/journey', element: <JourneyPage /> },
  { path: '/chat', element: <ChatPage /> },
  { path: '/nearby-care', element: <NearbyCare /> },
  { path: '/pregnancy-guide', element: <PregnancyGuide /> },
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/calendar', element: <CalendarPage /> },
  { path: '*', element: <NotFoundPage /> },
];

export type Path = '/' | '/journey' | '/chat' | '/nearby-care' | '/pregnancy-guide' | '/dashboard' | '/calendar';
export type Params = Record<string, string | undefined>;
