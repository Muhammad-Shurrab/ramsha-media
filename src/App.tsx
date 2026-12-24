import { MotionConfig } from 'motion/react';
import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { Layout } from './components/Layout';
import { useSite } from './data/SiteProvider';
import { IntroProvider } from './lib/intro';
import Home from './pages/Home';

const Services = lazy(() => import('./pages/Services'));
const Work = lazy(() => import('./pages/Work'));
const Project = lazy(() => import('./pages/Project'));
const Packages = lazy(() => import('./pages/Packages'));
const About = lazy(() => import('./pages/About'));
const Order = lazy(() => import('./pages/Order'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  const { ready } = useSite();
  const isAdmin = useLocation().pathname.startsWith('/admin');
  return (
    <MotionConfig reducedMotion="user">
      <IntroProvider ready={ready} instant={isAdmin}>
        <Routes>
          <Route path="/admin/*" element={<Suspense fallback={<div className="min-h-dvh" role="status" aria-label="جاري التحميل" />}><AdminApp /></Suspense>} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="services" element={<Services />} />
            <Route path="work" element={<Work />} />
            <Route path="work/:slug" element={<Project />} />
            <Route path="packages" element={<Packages />} />
            <Route path="about" element={<About />} />
            <Route path="order" element={<Order />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </IntroProvider>
    </MotionConfig>
  );
}
