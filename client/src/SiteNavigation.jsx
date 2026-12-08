import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './site-navigation.css';

const primaryLinks = [
  { to: '/home', label: 'หน้าแรก', match: (path) => path === '/home' },
  { to: '/', label: 'แผนที่ 6 จุด', match: (path) => path === '/' || path.startsWith('/exhibits/') },
  { to: '/ar', label: 'กล้อง AR', match: (path) => path === '/ar' },
  { to: '/animals', label: 'ค้นเรื่องสัตว์', match: (path) => path === '/animals' },
];

const moreLinks = [
  { to: '/quiz', label: 'ทบทวนหลักฐาน' },
  { to: '/passport', label: 'สมุดเยี่ยมชม' },
  { to: '/activities', label: 'กิจกรรมเรียนรู้' },
  { to: '/showtime', label: 'เรื่องที่เปิดดูได้' },
  { to: '/tickets', label: 'ตัวประมาณค่าใช้จ่าย' },
  { to: '/more', label: 'ภาพรวมของฉัน' },
  { to: '/membership', label: 'การสนับสนุน' },
  { to: '/adopt', label: 'เรียนรู้การอุปถัมภ์' },
  { to: '/login', label: 'เข้าสู่ระบบสมาชิก' },
];

let previousRoute = null;

function BackContext({ pathname }) {
  if (pathname === '/home') return <span className="site-context">นิทรรศการสัตว์ป่าไทย</span>;
  const mapContext = pathname === '/' || pathname.startsWith('/exhibits/');
  return (
    <Link className="site-back" to={mapContext ? '/home' : '/'}>
      <span aria-hidden="true">←</span> {mapContext ? 'กลับหน้าแรก' : 'กลับแผนที่'}
    </Link>
  );
}

export default function SiteNavigation({ tone = 'light' }) {
  const { pathname } = useLocation();
  const moreRef = useRef(null);
  const moreActive = moreLinks.some((item) => item.to === pathname);

  useLayoutEffect(() => {
    const shouldMoveFocus = previousRoute !== null
      && previousRoute !== pathname
      && !pathname.startsWith('/exhibits/');
    previousRoute = pathname;
    if (!shouldMoveFocus) return;
    document.querySelector('[data-route-title]')?.focus({ preventScroll: true });
  }, [pathname]);

  function closeMoreOnEscape(event) {
    if (event.key !== 'Escape' || !moreRef.current?.open) return;
    event.preventDefault();
    moreRef.current.open = false;
    moreRef.current.querySelector('summary')?.focus();
  }

  return (
    <div className={`site-nav-shell site-nav-${tone}`}>
      <BackContext pathname={pathname} />
      <nav className="site-nav" aria-label="เส้นทางหลักของ Avenzoo">
        <Link className="site-brand" to="/home" aria-label="Avenzoo หน้าแรก">
          Avenzoo<span aria-hidden="true">.</span>
        </Link>
        <div className="site-primary-links">
          {primaryLinks.map((item) => {
            const current = item.match(pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={current ? 'page' : undefined}
                className={current ? 'is-current' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <details className="site-more" ref={moreRef} onKeyDown={closeMoreOnEscape}>
          <summary aria-current={moreActive ? 'page' : undefined}>เพิ่มเติม</summary>
          <div>
            {moreLinks.map((item) => (
              <Link key={item.to} to={item.to} aria-current={pathname === item.to ? 'page' : undefined}>
                {item.label}
              </Link>
            ))}
          </div>
        </details>
      </nav>
    </div>
  );
}
