import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './visitor-info-routes.css';

const INTEREST_KEY = 'oak-visitor-activity-interest-v1';

const ACTIVITIES = [
  {
    id: 'camera-reading',
    title: 'อ่านหลักฐานจากกล้องดักถ่าย',
    description: 'เทียบจำนวนครั้งที่กล้องบันทึกได้กับจำนวนคืนกล้อง โดยไม่ตีความว่าเป็นจำนวนเสือ',
    href: '/exhibits/camera-tower',
    linkLabel: 'เปิดเรื่องกล้องทับลาน',
  },
  {
    id: 'seagrass-observation',
    title: 'สังเกตการเปลี่ยนแปลงของหญ้าทะเล',
    description: 'อ่านพื้นที่และความปกคลุมเป็นคนละหน่วย แล้วเปิดหลักฐานประกอบก่อนสรุป',
    href: '/exhibits/seagrass',
    linkLabel: 'เปิดเรื่องหญ้าทะเล',
  },
  {
    id: 'food-awareness',
    title: 'ทบทวนผลของอาหารจากคน',
    description: 'ดูว่าของกินและเศษอาหารจากคนเกี่ยวข้องกับพฤติกรรมสัตว์ป่าอย่างไร',
    href: '/exhibits/rest-table',
    linkLabel: 'เปิดเรื่องจุดพัก',
  },
];

const AVAILABLE_STORIES = [
  { title: 'หอสังเกตการณ์และกล้องดักถ่าย', note: 'หลักฐานสัตว์ป่าไทย', href: '/exhibits/camera-tower' },
  { title: 'หญ้าทะเลและพะยูน', note: 'ถิ่นที่อยู่ชายฝั่ง', href: '/exhibits/seagrass' },
  { title: 'จุดพักและอาหารจากคน', note: 'พฤติกรรมที่ทำร้ายสัตว์โดยไม่รู้ตัว', href: '/exhibits/rest-table' },
];

const TICKET_TYPES = [
  { id: 'adult', label: 'ผู้ใหญ่', demoPrice: 200 },
  { id: 'child', label: 'เด็ก', demoPrice: 100 },
  { id: 'senior', label: 'ผู้สูงอายุ', demoPrice: 120 },
];

function readSavedInterests() {
  try {
    const value = JSON.parse(window.localStorage.getItem(INTEREST_KEY) || '[]');
    return Array.isArray(value) ? value.filter((id) => ACTIVITIES.some((item) => item.id === id)) : [];
  } catch {
    return [];
  }
}

function VisitorInfoShell({ eyebrow, title, intro, children }) {
  return (
    <main className="visitor-page">
      <a className="visitor-skip" href="#visitor-main">ข้ามไปเนื้อหา</a>
      <header className="visitor-header">
        <Link className="visitor-wordmark" to="/home">Avenzoo<span aria-hidden="true">.</span></Link>
        <nav aria-label="เมนูข้อมูลผู้เข้าชม">
          <Link to="/">แผนที่</Link>
          <Link to="/activities">กิจกรรม</Link>
          <Link to="/showtime">รอบการเรียนรู้</Link>
          <Link to="/tickets">ประมาณค่าใช้จ่าย</Link>
        </nav>
      </header>

      <section className="visitor-heading" id="visitor-main" tabIndex="-1">
        <p>{eyebrow}</p>
        <h1>{title}</h1>
        <div className="visitor-intro">{intro}</div>
      </section>

      {children}

      <footer className="visitor-footer">
        <Link to="/more">ดูทางเลือกอื่นในนิทรรศการ</Link>
        <span>ข้อมูลที่บันทึกในหน้านี้อยู่ในเบราว์เซอร์เท่านั้น</span>
      </footer>
    </main>
  );
}

export function ActivitiesRoute() {
  const [saved, setSaved] = useState(readSavedInterests);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    try {
      window.localStorage.setItem(INTEREST_KEY, JSON.stringify(saved));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [saved]);

  function toggleInterest(id) {
    setSaved((current) => (
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    ));
  }

  return (
    <VisitorInfoShell
      eyebrow="สำรวจตามความสนใจ"
      title="กิจกรรมอ่านหลักฐาน"
      intro={(
        <>
          <p>เลือกเรื่องที่อยากกลับมาอ่านได้ โดยไม่ต้องสมัครหรือจองกิจกรรม</p>
          <p className="visitor-honesty"><strong>หมายเหตุ:</strong> การกดสนใจเป็นบันทึกส่วนตัวในเบราว์เซอร์นี้ ไม่ใช่การลงทะเบียนกับสวนสัตว์หรือสถานที่จริง</p>
        </>
      )}
    >
      <section className="visitor-activity-grid" aria-labelledby="activity-list-title">
        <div className="visitor-section-heading">
          <h2 id="activity-list-title">กิจกรรมที่เปิดดูได้ตอนนี้</h2>
          <p aria-live="polite">{saved.length} เรื่องที่บันทึกไว้</p>
        </div>

        <div className="visitor-card-grid">
          {ACTIVITIES.map((activity, index) => {
            const isSaved = saved.includes(activity.id);
            return (
              <article className="visitor-card" key={activity.id}>
                <span className="visitor-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
                <div className="visitor-card-actions">
                  <Link to={activity.href}>{activity.linkLabel}</Link>
                  <button
                    type="button"
                    aria-pressed={isSaved}
                    onClick={() => toggleInterest(activity.id)}
                  >
                    {isSaved ? 'บันทึกแล้ว — ยกเลิก' : 'สนใจไว้ดูภายหลัง'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {!storageAvailable && (
          <p className="visitor-alert" role="status">
            เบราว์เซอร์นี้ไม่อนุญาตให้บันทึกความสนใจ แต่ยังเปิดทุกเรื่องได้ตามปกติ
          </p>
        )}
      </section>
    </VisitorInfoShell>
  );
}

export function ShowtimeRoute() {
  return (
    <VisitorInfoShell
      eyebrow="ไม่มีตารางเวลาสมมติ"
      title="เรื่องที่เปิดดูได้ทันที"
      intro={(
        <>
          <p>ระบบนี้ยังไม่ได้เชื่อมตารางแสดงหรือกิจกรรมจากสถานที่จริง จึงไม่แสดงเวลาเปิด รอบแสดง หรือที่นั่งที่ยังไม่ยืนยัน</p>
          <p className="visitor-honesty"><strong>ก่อนเดินทาง:</strong> โปรดตรวจเวลาและประกาศจากเว็บไซต์ทางการของสถานที่ที่ต้องการไป</p>
        </>
      )}
    >
      <section className="visitor-now" aria-labelledby="available-now-title">
        <div className="visitor-section-heading">
          <h2 id="available-now-title">สำรวจในนิทรรศการดิจิทัลแทนได้ตอนนี้</h2>
          <p>เปิดเมื่อไรก็ได้ ไม่มีการจอง</p>
        </div>

        <ol className="visitor-story-list">
          {AVAILABLE_STORIES.map((story) => (
            <li key={story.href}>
              <div>
                <span>{story.note}</span>
                <h3>{story.title}</h3>
              </div>
              <Link to={story.href}>เปิดเรื่อง <span aria-hidden="true">→</span></Link>
            </li>
          ))}
        </ol>

        <aside className="visitor-callout">
          <div>
            <p className="visitor-callout-label">ค้นตามหัวข้อ</p>
            <h2>ดูสัตว์และหลักฐานทั้งหมด</h2>
            <p>ใช้หน้ารวมเพื่อกรองสองโซนและเปิดเรื่องบนแผนที่</p>
          </div>
          <Link to="/animals">เปิดรายการสัตว์และเรื่องจัดแสดง</Link>
        </aside>
      </section>
    </VisitorInfoShell>
  );
}

export function TicketsRoute() {
  const [quantities, setQuantities] = useState(() => (
    Object.fromEntries(TICKET_TYPES.map((type) => [type.id, 0]))
  ));

  const total = useMemo(() => (
    TICKET_TYPES.reduce((sum, type) => sum + quantities[type.id] * type.demoPrice, 0)
  ), [quantities]);

  function updateQuantity(id, rawValue) {
    const parsed = Number.parseInt(rawValue, 10);
    const safeValue = Number.isFinite(parsed) ? Math.min(20, Math.max(0, parsed)) : 0;
    setQuantities((current) => ({ ...current, [id]: safeValue }));
  }

  function resetEstimate() {
    setQuantities(Object.fromEntries(TICKET_TYPES.map((type) => [type.id, 0])));
  }

  return (
    <VisitorInfoShell
      eyebrow="เครื่องคำนวณตัวอย่างในเครื่อง"
      title="ลองประมาณค่าใช้จ่าย"
      intro={(
        <>
          <p>ทดลองปรับจำนวนผู้เข้าชมเพื่อดูวิธีคำนวณยอดรวมเท่านั้น</p>
          <p className="visitor-warning"><strong>ไม่ใช่ราคาจริง:</strong> ตัวเลขด้านล่างเป็นราคาสมมติสำหรับสาธิตระบบ ไม่ใช่ราคาของสวนสัตว์ใด และไม่มีการจอง ชำระเงิน หรือยืนยันสิทธิ์</p>
        </>
      )}
    >
      <section className="visitor-estimator" aria-labelledby="estimator-title">
        <div className="visitor-estimator-form">
          <div className="visitor-section-heading">
            <h2 id="estimator-title">จำนวนผู้เข้าชม</h2>
            <p>ราคาสมมติ · บาท</p>
          </div>

          {TICKET_TYPES.map((type) => (
            <div className="visitor-quantity-row" key={type.id}>
              <label htmlFor={'ticket-' + type.id}>
                <strong>{type.label}</strong>
                <span>{type.demoPrice.toLocaleString('th-TH')} บาท / คน (ตัวอย่าง)</span>
              </label>
              <div className="visitor-stepper">
                <button
                  type="button"
                  aria-label={'ลดจำนวน' + type.label}
                  onClick={() => updateQuantity(type.id, quantities[type.id] - 1)}
                  disabled={quantities[type.id] === 0}
                >
                  −
                </button>
                <input
                  id={'ticket-' + type.id}
                  inputMode="numeric"
                  type="number"
                  min="0"
                  max="20"
                  value={quantities[type.id]}
                  onChange={(event) => updateQuantity(type.id, event.target.value)}
                />
                <button
                  type="button"
                  aria-label={'เพิ่มจำนวน' + type.label}
                  onClick={() => updateQuantity(type.id, quantities[type.id] + 1)}
                  disabled={quantities[type.id] === 20}
                >
                  +
                </button>
              </div>
            </div>
          ))}

          <button className="visitor-reset" type="button" onClick={resetEstimate}>ล้างจำนวนทั้งหมด</button>
        </div>

        <aside className="visitor-total" aria-labelledby="estimate-total-title">
          <p id="estimate-total-title">ยอดรวมตัวอย่าง</p>
          <output aria-live="polite">{total.toLocaleString('th-TH')} <span>บาท</span></output>
          <ul>
            <li>ไม่ส่งข้อมูลออกจากอุปกรณ์</li>
            <li>ไม่เก็บชื่อ เบอร์โทร หรือข้อมูลส่วนบุคคล</li>
            <li>ไม่ใช่ระบบจำหน่ายตั๋วหรือยืนยันการเข้าชม</li>
          </ul>
          <Link to="/">กลับไปสำรวจแผนที่ฟรี</Link>
        </aside>
      </section>
    </VisitorInfoShell>
  );
}

export default function VisitorInfoRoutes({ pathname }) {
  if (pathname === '/activities') return <ActivitiesRoute />;
  if (pathname === '/showtime') return <ShowtimeRoute />;
  if (pathname === '/tickets') return <TicketsRoute />;
  return null;
}
