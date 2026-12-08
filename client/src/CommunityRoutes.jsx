import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './community-routes.css';

function CommunityShell({ eyebrow, title, children }) {
  return (
    <main className="community-page">
      <a className="community-skip" href="#community-main">ข้ามไปเนื้อหา</a>
      <header className="community-header">
        <Link className="community-wordmark" to="/">Avenzoo<span aria-hidden="true">.</span></Link>
        <nav aria-label="เมนูส่วนร่วม">
          <Link to="/more">ภาพรวมของฉัน</Link>
          <Link to="/membership">เรียนรู้การสนับสนุน</Link>
          <Link to="/adopt">อนุรักษ์อย่างรับผิดชอบ</Link>
          <Link to="/login">เข้าสู่ระบบ</Link>
        </nav>
      </header>
      <section className="community-title" id="community-main" tabIndex="-1">
        <p>{eyebrow}</p>
        <h1>{title}</h1>
      </section>
      {children}
    </main>
  );
}

function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function MoreRoute() {
  const [snapshot, setSnapshot] = useState(() => ({
    quiz: readJson('oak-quiz-last-v1', null),
    visits: readJson('oak-digital-visits-v1', []),
    interests: readJson('oak-activity-interests-v1', []),
  }));

  useEffect(() => {
    function refresh() {
      setSnapshot({
        quiz: readJson('oak-quiz-last-v1', null),
        visits: readJson('oak-digital-visits-v1', []),
        interests: readJson('oak-activity-interests-v1', []),
      });
    }
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const nextStep = useMemo(() => {
    if (!snapshot.visits.length) return { to: '/', label: 'เปิดแผนที่และอ่านเรื่องแรก' };
    if (!snapshot.quiz) return { to: '/quiz', label: 'ทบทวนหลักฐานด้วยคำถามสั้น ๆ' };
    if (!snapshot.interests.length) return { to: '/activities', label: 'บันทึกหัวข้อที่อยากกลับมาอ่าน' };
    return { to: '/animals', label: 'ค้นเรื่องจัดแสดงเพิ่มเติม' };
  }, [snapshot]);

  return (
    <CommunityShell eyebrow="ข้อมูลในเบราว์เซอร์เครื่องนี้เท่านั้น" title="สิ่งที่ฉันสำรวจแล้ว">
      <p className="community-disclosure">
        หน้านี้รวมเฉพาะสถานะการเรียนรู้ที่ไม่ระบุตัวบุคคลในเบราว์เซอร์นี้
        ไม่ใช่บัญชีสมาชิกและไม่ส่งข้อมูลไปยังเซิร์ฟเวอร์
      </p>
      <section className="progress-grid" aria-label="สรุปการสำรวจ">
        <article>
          <small>เรื่องที่เปิดอ่าน</small>
          <strong>{snapshot.visits.length}</strong>
          <span>จากนิทรรศการหกจุด</span>
        </article>
        <article>
          <small>ผลทบทวนล่าสุด</small>
          <strong>{snapshot.quiz ? `${snapshot.quiz.score}/${snapshot.quiz.total}` : '—'}</strong>
          <span>{snapshot.quiz ? 'บันทึกเฉพาะคะแนนล่าสุด' : 'ยังไม่ได้ทำแบบทบทวน'}</span>
        </article>
        <article>
          <small>หัวข้อที่บันทึกไว้</small>
          <strong>{snapshot.interests.length}</strong>
          <span>ความสนใจในเครื่องนี้ ไม่ใช่การจอง</span>
        </article>
      </section>
      <section className="next-step">
        <h2>ไปต่อแบบไม่ต้องสมัครบัญชี</h2>
        <Link to={nextStep.to}>{nextStep.label} <span aria-hidden="true">→</span></Link>
      </section>
    </CommunityShell>
  );
}

function MembershipRoute() {
  return (
    <CommunityShell eyebrow="ข้อมูลเปรียบเทียบ ไม่ใช่แบบสมัครสมาชิก" title="สนับสนุนอย่างเข้าใจ">
      <p className="community-disclosure">
        Avenzoo ไม่รับสมัครสมาชิก ไม่รับชำระเงิน และไม่ได้เป็นตัวแทนของสวนสัตว์
        หน้านี้ช่วยแยกการเรียนรู้ การติดตามข้อมูลทางการ และช่องทางสนับสนุนที่องค์กรประกาศเอง
      </p>
      <section className="option-list">
        <article>
          <span className="option-number">01</span>
          <div>
            <h2>เรียนรู้จากหลักฐาน</h2>
            <p>อ่านเรื่องจัดแสดง เปรียบเทียบหน่วย วิธีสำรวจ และข้อจำกัดก่อนสรุปเกี่ยวกับสัตว์ป่า</p>
            <Link to="/animals">ดูเรื่องจัดแสดงทั้งหมด</Link>
          </div>
        </article>
        <article>
          <span className="option-number">02</span>
          <div>
            <h2>ตรวจข้อมูลจากสถานที่โดยตรง</h2>
            <p>เวลาเปิดบริการ กิจกรรม และเงื่อนไขอาจเปลี่ยนได้ ควรตรวจเว็บไซต์ทางการก่อนเดินทางหรือสนับสนุน</p>
            <ul>
              <li><a href="https://khaokheow.zoothailand.org/" target="_blank" rel="noreferrer">สวนสัตว์เปิดเขาเขียว — เว็บไซต์ทางการ</a></li>
              <li><a href="https://chiangmai.zoothailand.org/" target="_blank" rel="noreferrer">สวนสัตว์เชียงใหม่ — เว็บไซต์ทางการ</a></li>
            </ul>
          </div>
        </article>
        <article>
          <span className="option-number">03</span>
          <div>
            <h2>แยก “ซื้อสินค้า” ออกจาก “สนับสนุนโดยตรง”</h2>
            <p>การซื้อสินค้าทั่วไปไม่ได้แปลว่ารายได้ถึงงานอนุรักษ์ ใช้เฉพาะลิงก์สนับสนุนที่องค์กรระบุชัดและตรวจที่มาก่อนเสมอ</p>
            <Link to="/">ดูชั้นข้อมูลจุดสนับสนุนบนแผนที่</Link>
          </div>
        </article>
      </section>
    </CommunityShell>
  );
}

function AdoptRoute() {
  return (
    <CommunityShell eyebrow="เรียนรู้ก่อนสนับสนุน" title="การอุปถัมภ์ไม่ใช่การซื้อสัตว์">
      <p className="community-disclosure">
        หน้านี้ไม่มีการรับเงิน ไม่มีใบรับรอง ไม่มีการจับคู่สัตว์ และไม่ยืนยันการอุปถัมภ์
        คำว่า “อุปถัมภ์” ควรหมายถึงการสนับสนุนโครงการที่ตรวจสอบได้—not การเป็นเจ้าของสัตว์ป่า
      </p>
      <section className="adopt-learning">
        <article>
          <h2>ตรวจว่าใครเป็นผู้รับเงิน</h2>
          <p>เปิดเว็บไซต์ของหน่วยงานหรือสถานที่โดยตรง ตรวจชื่อโครงการ วัตถุประสงค์ และเงื่อนไขล่าสุดก่อนทำรายการใด ๆ</p>
        </article>
        <article>
          <h2>ดูว่ารายงานผลอย่างไร</h2>
          <p>โครงการที่น่าเชื่อถือควรอธิบายว่างบประมาณใช้กับงานใด และแยกค่าเลี้ยงดู การวิจัย การฟื้นฟูถิ่นอาศัย และการศึกษาให้ชัด</p>
        </article>
        <article>
          <h2>ไม่รบกวนสัตว์เพื่อแลกกับประสบการณ์</h2>
          <p>หลีกเลี่ยงข้อเสนอที่ใช้การสัมผัส ป้อนอาหาร ถ่ายรูปใกล้ชิด หรือคำรับรองเกินจริงเป็นสิ่งตอบแทน</p>
        </article>
      </section>
      <div className="official-resources">
        <h2>เริ่มจากแหล่งทางการ</h2>
        <a href="https://portal.dnp.go.th/" target="_blank" rel="noreferrer">กรมอุทยานแห่งชาติ สัตว์ป่า และพันธุ์พืช</a>
        <a href="https://www.dmcr.go.th/" target="_blank" rel="noreferrer">กรมทรัพยากรทางทะเลและชายฝั่ง</a>
        <Link to="/membership">กลับไปดูวิธีสนับสนุนอย่างเข้าใจ</Link>
      </div>
    </CommunityShell>
  );
}

function LoginRoute() {
  const [session, setSession] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/member/session', { credentials: 'same-origin' })
      .then((response) => response.ok ? response.json() : { authenticated: false })
      .then((payload) => { if (!cancelled) setSession(payload); })
      .catch(() => { if (!cancelled) setSession({ authenticated: false }); });
    return () => { cancelled = true; };
  }, []);

  async function login(event) {
    event.preventDefault();
    setMessage('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch('/api/member/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: form.get('username'), password: form.get('password') }),
    });
    const payload = await response.json();
    formElement.reset();
    if (!response.ok) {
      setMessage(payload.error || 'เข้าสู่ระบบไม่สำเร็จ');
      return;
    }
    setSession(payload);
    setMessage('เข้าสู่ระบบสมาชิกแล้ว');
  }

  async function logout() {
    const response = await fetch('/api/member/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'x-csrf-token': session.csrf },
    });
    if (!response.ok) {
      setMessage('ออกจากระบบไม่สำเร็จ');
      return;
    }
    setSession({ authenticated: false });
    setMessage('ออกจากระบบแล้ว');
  }

  return (
    <CommunityShell eyebrow="บัญชีสมาชิกที่ตั้งค่าโดยผู้ดูแล" title="เข้าสู่ระบบเพื่อแนะนำลิงก์">
      <p className="community-disclosure">
        ไม่มีการสมัครบัญชีสาธารณะในรุ่นนี้ การอ่านนิทรรศการไม่ต้องเข้าสู่ระบบ
        สมาชิกใช้บัญชีที่ผู้ดูแลตั้งค่าไว้เพื่อส่งลิงก์เข้าคิวตรวจเท่านั้น
      </p>
      {session === null && <p role="status">กำลังตรวจสถานะ…</p>}
      {session?.authenticated ? (
        <section className="login-panel">
          <h2>เข้าสู่ระบบแล้ว</h2>
          <p>บัญชี: <strong>{session.username}</strong></p>
          <p>เปิดจุดสนับสนุนสวนสัตว์บนแผนที่เพื่อแนะนำลิงก์สินค้า ระบบจะเก็บเป็น pending จนกว่าผู้ดูแลจะอนุมัติ</p>
          <div className="login-actions">
            <Link to="/">กลับไปแผนที่</Link>
            <button type="button" onClick={logout}>ออกจากระบบ</button>
          </div>
        </section>
      ) : session && (
        <form className="login-panel" onSubmit={login}>
          <label>ชื่อผู้ใช้<input name="username" autoComplete="username" required /></label>
          <label>รหัสผ่าน<input name="password" type="password" autoComplete="current-password" required /></label>
          <button type="submit">เข้าสู่ระบบสมาชิก</button>
          <p>ยังไม่มีบัญชี? รุ่นนี้ไม่มีการสมัครสาธารณะ โปรดใช้บัญชีที่ผู้ดูแลจัดให้</p>
        </form>
      )}
      <p className="curator-entry">ผู้ดูแลเนื้อหา: <Link to="/curator">เปิดหน้าผู้ดูแล</Link></p>
      {message && <p className="community-message" role="status">{message}</p>}
    </CommunityShell>
  );
}

export default function CommunityRoutes({ pathname }) {
  if (pathname === '/more') return <MoreRoute />;
  if (pathname === '/membership') return <MembershipRoute />;
  if (pathname === '/adopt') return <AdoptRoute />;
  if (pathname === '/login') return <LoginRoute />;
  return null;
}
