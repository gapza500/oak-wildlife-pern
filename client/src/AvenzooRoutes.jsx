import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './avenzoo-routes.css';

const ZONES = {
  wildlife: '�Ҿ����ѵ������',
  awareness: '�ĵԡ������������ѵ������������',
};

const QUIZ = [
  {
    question: '���ͧ�Ѻ�ҹ�ѹ�֡�� 131 ����㹻� 2558 ��� 493 ����㹻� 2559 ������ҹ��ѡ�ҹ��١��ͧ?',
    answers: ['�ӹǹ����������� 362 ���', '�繨ӹǹ���駷����ͧ�ѹ�֡�� �����ӹǹ����', '���ͷء��Ƕ١�ѹ�֡�ú����'],
    correct: 1,
    note: '�ӹǹ�ش��駡��ͧ��Ф׹���Ǩ��ҧ�ѹ �֧�����դ����繨ӹǹ���������������Ъҡ��µç',
  },
  {
    question: '����;��ѵ���������ҧ�ѡ�Թ����� ���㴪���Ŵ�š�з����ԧ?',
    answers: ['�����ɪ��������', '������������ѵ����§��������', '���������Т�С�Ѻ������'],
    correct: 2,
    note: '�������÷�����ѵ���鹡Ѻ����èҡ���� ������������������µç',
  },
  {
    question: '����Ţ ���鹷��˭�ҷ��Ŕ ��� ��������������� �����ҹ���ҧ��?',
    answers: ['�繤���˹������͸Ժ�¤����Ե�', '����繤�һ�Ъҡþ��ٹ��', '��᷹�ӹǹ���ٹ��ѹ���ѹ��'],
    correct: 0,
    note: '��鹷����Ф����������繢����Ŷ������� �����ӹǹ���ٹ ��е���Ţ�дѺ�����������Ңͧ����Ҵ˹�����',
  },
];

function Shell({ title, eyebrow, children }) {
  return (
    <main className="av-page">
      <a className="av-skip" href="#av-main">�����������</a>
      <header className="av-header">
        <Link className="av-wordmark" to="/home">Avenzoo<span aria-hidden="true">.</span></Link>
        <nav aria-label="��ǹ��ѡ">
          <Link to="/">Ἱ���</Link>
          <Link to="/animals">�ѵ��</Link>
          <Link to="/quiz">���ǹ</Link>
          <Link to="/passport">��ش��������</Link>
        </nav>
      </header>
      <section className="av-title" id="av-main" tabIndex="-1">
        <p>{eyebrow}</p>
        <h1>{title}</h1>
      </section>
      {children}
    </main>
  );
}

function HomeRoute() {
  return (
    <Shell eyebrow="�Է��ȡ���ѵ������" title="���Ǩ�ҡʶҹ��� ���Ǥ����Դ����ͧ">
      <section className="av-home-grid">
        <figure className="av-home-scene">
          <img src="/preview/exhibit/images/nong-phak-chi.jpg" alt="���ѧࡵ��ó�˹ͧ�ѡ�� �ͧ��ҹ�ҧ�Թ��з��˭��" />
          <figcaption>���ѧࡵ��ó�˹ͧ�ѡ�� ? �Ҿ��Сͺʶҹ����ԧ������ôԵ�����ͧ�Ѵ�ʴ�</figcaption>
        </figure>
        <div className="av-home-copy">
          <p>������ҡἹ���Է��ȡ��ˡ�ش ��ҹ��ѡ�ҹ�ѵ��������мŨҡ�ĵԡ����� �����纺ѹ�֡����������������������������ͧ�����ҹ��</p>
          <div className="av-destinations">
            <Link className="av-primary" to="/">�ԴἹ���Է��ȡ�� <span aria-hidden="true"></span></Link>
            <Link to="/animals">�����ѵ���������ͧ�Ѵ�ʴ� <span aria-hidden="true"></span></Link>
            <Link to="/ar">�ͧ���ͧ�ѵ�� 2 �Ե� <span aria-hidden="true"></span></Link>
            <Link to="/quiz">���ǹ�����ҹ��ѡ�ҹ <span aria-hidden="true"></span></Link>
            <Link to="/passport">�Դ��ش���������ԨԷ�� <span aria-hidden="true"></span></Link>
          </div>
        </div>
      </section>
    </Shell>
  );
}

function useExhibits() {
  const [state, setState] = useState({ loading: true, exhibits: [], error: '' });
  useEffect(() => {
    let cancelled = false;
    fetch('/api/exhibits')
      .then((response) => {
        if (!response.ok) throw new Error('EXHIBIT_DATA_UNAVAILABLE');
        return response.json();
      })
      .then((payload) => { if (!cancelled) setState({ loading: false, exhibits: payload.exhibits || [], error: '' }); })
      .catch(() => { if (!cancelled) setState({ loading: false, exhibits: [], error: '��Ŵ��¡�èѴ�ʴ������㹢�й��' }); });
    return () => { cancelled = true; };
  }, []);
  return state;
}

function AnimalsRoute() {
  const { loading, exhibits, error } = useExhibits();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const zone = params.get('zone') || 'all';
  const filtered = useMemo(() => exhibits.filter((item) => {
    const matchesZone = zone === 'all' || item.zone === zone;
    const needle = query.trim().toLocaleLowerCase('th');
    return matchesZone && (!needle || `${item.title} ${item.short_label} ${item.map_region}`.toLocaleLowerCase('th').includes(needle));
  }), [exhibits, query, zone]);

  function chooseZone(nextZone) {
    const next = new URLSearchParams(params);
    if (nextZone === 'all') next.delete('zone'); else next.set('zone', nextZone);
    setParams(next, { replace: true });
  }

  return (
    <Shell eyebrow="�鹨ҡ������ PostgreSQL" title="�ѵ���������ͧ�Ѵ�ʴ�">
      <section className="av-filters" aria-label="��ǡ�ͧ��¡���ѵ��">
        <label>����<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="�� ���� ���ٹ �����" /></label>
        <fieldset>
          <legend>���͡⫹</legend>
          {[['all', '������'], ...Object.entries(ZONES)].map(([value, label]) => (
            <button type="button" aria-pressed={zone === value} onClick={() => chooseZone(value)} key={value}>{label}</button>
          ))}
        </fieldset>
      </section>
      {loading && <p role="status">���ѧ��Ŵ��¡�Å</p>}
      {error && <p className="av-error" role="alert">{error}</p>}
      {!loading && !error && (
        <section className="av-exhibit-list" aria-live="polite">
          <h2>{filtered.length} ����ͧ��辺</h2>
          <div>
            {filtered.map((item) => (
              <article key={item.slug}>
                <p>{ZONES[item.zone]}</p>
                <h3>{item.title}</h3>
                <span>{item.map_region}</span>
                <Link to={`/exhibits/${item.slug}`}>�Դ����ͧ��Ἱ��� <span aria-hidden="true"></span></Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </Shell>
  );
}

function QuizRoute() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [last, setLast] = useState(() => {
    try { return JSON.parse(localStorage.getItem('oak-quiz-last-v1')); } catch { return null; }
  });
  const finished = step >= QUIZ.length;
  const score = answers.reduce((total, answer, index) => total + (answer === QUIZ[index].correct ? 1 : 0), 0);

  function answer(index) {
    const next = [...answers, index];
    setAnswers(next);
    if (step + 1 === QUIZ.length) {
      const result = { score: next.reduce((total, value, i) => total + (value === QUIZ[i].correct ? 1 : 0), 0), total: QUIZ.length };
      localStorage.setItem('oak-quiz-last-v1', JSON.stringify(result));
      setLast(result);
    }
    setStep(step + 1);
  }

  function restart() { setStep(0); setAnswers([]); }

  return (
    <Shell eyebrow="������ṹ�ѭ��" title="���ǹ�����ҹ��ѡ�ҹ">
      <section className="av-quiz">
        {!finished ? (
          <>
            <p>��� {step + 1} �ҡ {QUIZ.length}</p>
            <h2>{QUIZ[step].question}</h2>
            <div className="av-answer-list">
              {QUIZ[step].answers.map((answerText, index) => <button type="button" key={answerText} onClick={() => answer(index)}>{answerText}</button>)}
            </div>
            {step > 0 && <p className="av-explanation"><strong>��͡�͹˹��:</strong> {QUIZ[step - 1].note}</p>}
          </>
        ) : (
          <div className="av-result" role="status">
            <p>���ͺ���</p>
            <strong>{score} / {QUIZ.length}</strong>
            <p>{QUIZ.at(-1).note}</p>
            <button type="button" onClick={restart}>��������ǹ����</button>
          </div>
        )}
        {last && <p className="av-last-result">������ش������������: {last.score}/{last.total}</p>}
      </section>
    </Shell>
  );
}

function PassportRoute() {
  const { loading, exhibits, error } = useExhibits();
  const [query, setQuery] = useState('');
  const [visited, setVisited] = useState(() => {
    try { return JSON.parse(localStorage.getItem('oak-digital-visits-v1')) || []; } catch { return []; }
  });
  const visible = exhibits.filter((item) => `${item.title} ${item.short_label}`.toLocaleLowerCase('th').includes(query.trim().toLocaleLowerCase('th')));
  const badges = [visited.length >= 1 && '��������Ǩ', visited.length >= 3 && '��ҹ�������', visited.length >= 6 && '�úˡ����ͧ'].filter(Boolean);

  function markVisited(slug) {
    const next = [...new Set([...visited, slug])];
    setVisited(next);
    localStorage.setItem('oak-digital-visits-v1', JSON.stringify(next));
  }

  return (
    <Shell eyebrow="����������������ҹ��" title="��ش���������ԨԷ��">
      <section className="av-passport-summary">
        <p><strong>{visited.length}</strong> / {exhibits.length || 6} ����ͧ�������׹�ѹ�������������</p>
        <div aria-label="��ҷ�����Ѻ">{badges.length ? badges.map((badge) => <span key={badge}>{badge}</span>) : <span>�ѧ����յ��</span>}</div>
      </section>
      <label className="av-passport-search">��������ͧ<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      {loading && <p role="status">���ѧ��Ŵ��¡�Å</p>}
      {error && <p className="av-error" role="alert">{error}</p>}
      <section className="av-stamps">
        {visible.map((item) => {
          const done = visited.includes(item.slug);
          return (
            <article key={item.slug} className={done ? 'is-visited' : ''}>
              <span aria-hidden="true">{done ? '?' : '	'}</span>
              <div><h2>{item.short_label}</h2><p>{item.map_region}</p></div>
              <Link to={`/exhibits/${item.slug}`}>�Դ����ͧ</Link>
              <button type="button" disabled={done} onClick={() => markVisited(item.slug)}>{done ? '������������' : '�ѹ�֡���������������'}</button>
            </article>
          );
        })}
      </section>
    </Shell>
  );
}

export default function AvenzooFeatureRouter({ pathname }) {
  if (pathname === '/home') return <HomeRoute />;
  if (pathname === '/animals') return <AnimalsRoute />;
  if (pathname === '/quiz') return <QuizRoute />;
  if (pathname === '/passport') return <PassportRoute />;
  return null;
}

