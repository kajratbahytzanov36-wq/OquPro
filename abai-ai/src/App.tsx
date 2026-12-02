import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import Home from './pages/Home';

const Chat = lazy(() => import('./pages/Chat'));
const QaraSozder = lazy(() => import('./pages/QaraSozder'));
const QaraSozDetail = lazy(() => import('./pages/QaraSozDetail'));
const Poems = lazy(() => import('./pages/Poems'));
const PoemDetail = lazy(() => import('./pages/PoemDetail'));
const Biography = lazy(() => import('./pages/Biography'));
const Literature = lazy(() => import('./pages/Literature'));
const Language = lazy(() => import('./pages/Language'));
const Dictionary = lazy(() => import('./pages/Dictionary'));
const Tests = lazy(() => import('./pages/Tests'));
const TestRun = lazy(() => import('./pages/TestRun'));
const Quiz = lazy(() => import('./pages/Quiz'));
const Creative = lazy(() => import('./pages/Creative'));
const Essay = lazy(() => import('./pages/Essay'));
const PoemAnalysis = lazy(() => import('./pages/PoemAnalysis'));
const TextWork = lazy(() => import('./pages/TextWork'));
const Museum = lazy(() => import('./pages/Museum'));
const Grades = lazy(() => import('./pages/Grades'));
const Lesson = lazy(() => import('./pages/Lesson'));
const StudentCabinet = lazy(() => import('./pages/StudentCabinet'));
const TeacherCabinet = lazy(() => import('./pages/TeacherCabinet'));
const Achievements = lazy(() => import('./pages/Achievements'));
const Auth = lazy(() => import('./pages/Auth'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Loader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/suhbat" element={<Chat />} />
            <Route path="/qara-sozder" element={<QaraSozder />} />
            <Route path="/qara-sozder/:n" element={<QaraSozDetail />} />
            <Route path="/olender" element={<Poems />} />
            <Route path="/olender/:id" element={<PoemDetail />} />
            <Route path="/omirbayan" element={<Biography />} />
            <Route path="/adebiet" element={<Literature />} />
            <Route path="/til" element={<Language />} />
            <Route path="/sozdik" element={<Dictionary />} />
            <Route path="/test" element={<Tests />} />
            <Route path="/test/:id" element={<TestRun />} />
            <Route path="/viktorina" element={<Quiz />} />
            <Route path="/shygarmashylyq" element={<Creative />} />
            <Route path="/esse" element={<Essay />} />
            <Route path="/olen-taldau" element={<PoemAnalysis />} />
            <Route path="/matin" element={<TextWork />} />
            <Route path="/muzey" element={<Museum />} />
            <Route path="/synyp" element={<Grades />} />
            <Route path="/synyp/:grade" element={<Grades />} />
            <Route path="/sabaq/:id" element={<Lesson />} />
            <Route path="/kabinet" element={<StudentCabinet />} />
            <Route path="/mugalim" element={<TeacherCabinet />} />
            <Route path="/jetistikter" element={<Achievements />} />
            <Route path="/kiru" element={<Auth />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {pathname !== '/suhbat' && <Footer />}
    </div>
  );
}
