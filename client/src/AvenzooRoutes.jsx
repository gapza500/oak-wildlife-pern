import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './avenzoo-routes.css';

const ZONES = {
  wildlife: 'ภาพรวมสัตว์ป่าไทย',
  awareness: 'พฤติกรรมที่ทำร้ายสัตว์โดยไม่รู้ตัว',
};

const QUIZ = [
  {
    question: 'กล้องทับลานบันทึกได้ 131 ครั้งในปี 2558 และ 493 ครั้งในปี 2559 ข้อใดอ่านหลักฐานได้ถูกต้อง?',
    answers: ['จำนวนเสือเพิ่มขึ้น 362 ตัว', 'เป็นจำนวนครั้งที่กล้องบันทึกได้ ไม่ใช่จำนวนเสือ', 'เสือทุกตัวถูกบันทึกครบแล้ว'],
    correct: 1,
    note: 'จำนวนจุดตั้งกล้องและคืนสำรวจต่างกัน จึงห้ามตีความเป็นจำนวนเสือหรือแนวโน้มประชากรโดยตรง',
  },
  {
    question: 'เมื่อพบสัตว์ป่าระหว่างพักกินอาหาร สิ่งใดช่วยลดผลกระทบได้จริง?',
    answers: ['ทิ้งเศษชิ้นเล็กไว้', 'ยื่นอาหารให้สัตว์เพียงครั้งเดียว', 'เก็บอาหารและขยะกลับให้หมด'],
    correct: 2,
    note: 'เศษอาหารทำให้สัตว์คุ้นกับอาหารจากคนได้ แม้เราไม่ได้ยื่นให้โดยตรง',
  },
  {
    question: 'ตัวเลข “พื้นที่หญ้าทะเล” และ “ความปกคลุมเฉลี่ย” ควรอ่านอย่างไร?',
    answers: ['เป็นคนละหน่วยและอธิบายคนละมิติ', 'รวมเป็นค่าประชากรพะยูนได้', 'ใช้แทนจำนวนพะยูนในอันดามันได้'],
    correct: 0,
    note: 'พื้นที่และความปกคลุมเป็นข้อมูลถิ่นอาศัย ไม่ใช่จำนวนพะยูน และตัวเลขระดับประเทศไม่ใช่ค่าของชายหาดหนึ่งแห่ง',
  },
];

function Shell({ title, eyebrow, children }) {
  return (
    <main className="av-page">
      <a className="av-skip" href="#av-main">ข้ามไปเนื้อหา</a>
      <header className="av-header">
        <Link className="av-wordmark" to="/home">Avenzoo<span aria-hidden="true">.</span></Link>
        <nav aria-label="ส่วนหลัก">
          <Link to="/">แผนที่</Link>
          <Link to="/animals">สัตว์</Link>
          <Link to="/quiz">ทบทวน</Link>
          <Link to="/passport">สมุดเยี่ยมชม</Link>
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
    <Shell eyebrow="นิทรรศการสัตว์ป่าไทย" title="สำรวจจากสถานที่ แล้วค่อยเปิดเรื่อง">
      <section className="av-home-grid">
        <figure className="av-home-scene">
          <img src="/preview/exhibit/images/nong-phak-chi.jpg" alt="หอสังเกตการณ์หนองผักชี มองผ่านทางเดินและทุ่งหญ้า" />
          <figcaption>หอสังเกตการณ์หนองผักชี · ภาพประกอบสถานที่จริงพร้อมเครดิตในเรื่องจัดแสดง</figcaption>
        </figure>
        <div className="av-home-copy">
          <p>เริ่มจากแผนที่นิทรรศการหกจุด อ่านหลักฐานสัตว์ป่าไทยและผลจากพฤติกรรมคน แล้วเก็บบันทึกการเยี่ยมชมไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น</p>
          <div className="av-destinations">
            <Link className="av-primary" to="/">เปิดแผนที่นิทรรศการ <span aria-hidden="true">→</span></Link>
            <Link to="/animals">ค้นหาสัตว์และเรื่องจัดแสดง <span aria-hidden="true">→</span></Link>
            <Link to="/ar">ลองกล้องสัตว์ 2 มิติ <span aria-hidden="true">→</span></Link>
            <Link to="/quiz">ทบทวนการอ่านหลักฐาน <span aria-hidden="true">→</span></Link>
            <Link to="/passport">เปิดสมุดเยี่ยมชมดิจิทัล <span aria-hidden="true">→</span></Link>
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
      .catch(() => { if (!cancelled) setState({ loading: false, exhibits: [], error: 'โหลดรายการจัดแสดงไม่ได้ในขณะนี้' }); });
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
    <Shell eyebrow="ค้นจากข้อมูล PostgreSQL" title="สัตว์และเรื่องจัดแสดง">
      <section className="av-filters" aria-label="ตัวกรองรายการสัตว์">
        <label>ค้นหา<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="เช่น เสือ พะยูน อาหาร" /></label>
        <fieldset>
          <legend>เลือกโซน</legend>
          {[['all', 'ทั้งหมด'], ...Object.entries(ZONES)].map(([value, label]) => (
            <button type="button" aria-pressed={zone === value} onClick={() => chooseZone(value)} key={value}>{label}</button>
          ))}
        </fieldset>
      </section>
      {loading && <p role="status">กำลังโหลดรายการ…</p>}
      {error && <p className="av-error" role="alert">{error}</p>}
      {!loading && !error && (
        <section className="av-exhibit-list" aria-live="polite">
          <h2>{filtered.length} เรื่องที่พบ</h2>
          <div>
            {filtered.map((item) => (
              <article key={item.slug}>
                <p>{ZONES[item.zone]}</p>
                <h3>{item.title}</h3>
                <span>{item.map_region}</span>
                <Link to={`/exhibits/${item.slug}`}>เปิดเรื่องบนแผนที่ <span aria-hidden="true">→</span></Link>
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
    <Shell eyebrow="ไม่ใช่คะแนนบัญชี" title="ทบทวนการอ่านหลักฐาน">
      <section className="av-quiz">
        {!finished ? (
          <>
            <p>ข้อ {step + 1} จาก {QUIZ.length}</p>
            <h2>{QUIZ[step].question}</h2>
            <div className="av-answer-list">
              {QUIZ[step].answers.map((answerText, index) => <button type="button" key={answerText} onClick={() => answer(index)}>{answerText}</button>)}
            </div>
            {step > 0 && <p className="av-explanation"><strong>ข้อก่อนหน้า:</strong> {QUIZ[step - 1].note}</p>}
          </>
        ) : (
          <div className="av-result" role="status">
            <p>ผลรอบนี้</p>
            <strong>{score} / {QUIZ.length}</strong>
            <p>{QUIZ.at(-1).note}</p>
            <button type="button" onClick={restart}>เริ่มทบทวนใหม่</button>
          </div>
        )}
        {last && <p className="av-last-result">ผลล่าสุดในเบราว์เซอร์นี้: {last.score}/{last.total}</p>}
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
  const badges = [visited.length >= 1 && 'เริ่มสำรวจ', visited.length >= 3 && 'อ่านข้ามถิ่น', visited.length >= 6 && 'ครบหกเรื่อง'].filter(Boolean);

  function markVisited(slug) {
    const next = [...new Set([...visited, slug])];
    setVisited(next);
    localStorage.setItem('oak-digital-visits-v1', JSON.stringify(next));
  }

  return (
    <Shell eyebrow="เก็บในเบราว์เซอร์นี้เท่านั้น" title="สมุดเยี่ยมชมดิจิทัล">
      <section className="av-passport-summary">
        <p><strong>{visited.length}</strong> / {exhibits.length || 6} เรื่องที่ผู้ชมยืนยันว่าได้เยี่ยมชม</p>
        <div aria-label="ตราที่ได้รับ">{badges.length ? badges.map((badge) => <span key={badge}>{badge}</span>) : <span>ยังไม่มีตรา</span>}</div>
      </section>
      <label className="av-passport-search">ค้นหาเรื่อง<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      {loading && <p role="status">กำลังโหลดรายการ…</p>}
      {error && <p className="av-error" role="alert">{error}</p>}
      <section className="av-stamps">
        {visible.map((item) => {
          const done = visited.includes(item.slug);
          return (
            <article key={item.slug} className={done ? 'is-visited' : ''}>
              <span aria-hidden="true">{done ? '✓' : '○'}</span>
              <div><h2>{item.short_label}</h2><p>{item.map_region}</p></div>
              <Link to={`/exhibits/${item.slug}`}>เปิดเรื่อง</Link>
              <button type="button" disabled={done} onClick={() => markVisited(item.slug)}>{done ? 'เยี่ยมชมแล้ว' : 'บันทึกว่าเยี่ยมชมแล้ว'}</button>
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
