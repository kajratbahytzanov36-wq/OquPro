import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageHeader, Empty } from '../components/ui';
import { TestRunner } from '../components/test/TestRunner';
import { loadTest } from '../lib/testLookup';
import type { TestDef } from '../lib/types';

export default function TestRun() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const [test, setTest] = useState<TestDef | null | undefined>(undefined);
  useEffect(() => { setTest(undefined); loadTest(id).then(setTest).catch(() => setTest(null)); }, [id]);

  if (test === undefined) return <div className="py-20 text-center text-ivory/60">Жүктелуде…</div>;
  if (!test) return <div className="container-x py-16"><Empty title="Тест табылмады" text="Бұл тест жойылған немесе сізге қолжетімсіз." action={<Link to="/test" className="btn-gold">Тесттер тізімі</Link>} /></div>;

  return (
    <>
      <PageHeader title={test.title} subtitle={test.description} crumbs={[{ to: '/test', label: 'Тесттер' }, { label: test.title }]} />
      <div className="container-x max-w-4xl py-8">
        <TestRunner key={test.id} test={test} assignmentId={params.get('a')} />
      </div>
    </>
  );
}
