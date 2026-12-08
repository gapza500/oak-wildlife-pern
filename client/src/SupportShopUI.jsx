import { useId, useState } from 'react';
import './support-shop.css';

export function SupportLayerToggle({ enabled, onChange }) {
  return (
    <button
      className="support-layer-toggle"
      type="button"
      aria-pressed={enabled}
      onClick={() => onChange(!enabled)}
    >
      <span aria-hidden="true">＋</span>
      {enabled ? 'ซ่อนจุดสนับสนุนสวนสัตว์' : 'ดูจุดสนับสนุนสวนสัตว์'}
    </button>
  );
}

export function SupportVenuePins({ venues, selectedId, projectPoint, onSelect }) {
  return (
    <div className="support-venue-pins" aria-label="จุดข้อมูลสวนสัตว์ที่สนับสนุนได้">
      {venues.map((venue) => {
        const point = projectPoint(venue);
        return (
          <button
            className="support-venue-pin"
            key={venue.id}
            type="button"
            style={{ '--support-x': `${point.x}%`, '--support-y': `${point.y}%` }}
            aria-label={`เปิดข้อมูล ${venue.name} ${venue.region_label}`}
            aria-pressed={selectedId === venue.id}
            onClick={(event) => onSelect(venue, event.currentTarget)}
          >
            <span className="support-pin-mark" aria-hidden="true">สวนสัตว์</span>
            <span className="support-pin-name">{venue.name}</span>
          </button>
        );
      })}
    </div>
  );
}

function MemberSuggestionForm({ venue, memberAuth, onMemberLogin, onSubmitSuggestion }) {
  const usernameId = useId();
  const passwordId = useId();
  const urlId = useId();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  async function logIn(event) {
    event.preventDefault();
    setStatus('working');
    setMessage('');
    try {
      await onMemberLogin(credentials);
      setCredentials((current) => ({ ...current, password: '' }));
      setStatus('idle');
    } catch (error) {
      setStatus('error');
      setMessage(error.message || 'เข้าสู่ระบบไม่สำเร็จ');
    }
  }

  async function submitSuggestion(event) {
    event.preventDefault();
    setStatus('working');
    setMessage('');
    try {
      await onSubmitSuggestion({ venueId: venue.id, url });
      setUrl('');
      setStatus('success');
      setMessage('รับลิงก์แล้ว และจะยังไม่แสดงต่อสาธารณะจนกว่าผู้ดูแลจะตรวจ');
    } catch (error) {
      setStatus('error');
      setMessage(error.message || 'ส่งลิงก์ไม่สำเร็จ');
    }
  }

  if (!memberAuth?.authenticated) {
    return (
      <form className="support-suggestion-form" onSubmit={logIn}>
        <h3>เข้าสู่ระบบเพื่อแนะนำลิงก์</h3>
        <p>บัญชีสมาชิกทั่วไปแนะนำได้ โดยไม่ต้องเป็นผู้ดูแล</p>
        <label htmlFor={usernameId}>ชื่อผู้ใช้</label>
        <input
          id={usernameId}
          autoComplete="username"
          value={credentials.username}
          onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
          required
        />
        <label htmlFor={passwordId}>รหัสผ่าน</label>
        <input
          id={passwordId}
          type="password"
          autoComplete="current-password"
          value={credentials.password}
          onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
          required
        />
        <button type="submit" disabled={status === 'working'}>เข้าสู่ระบบสมาชิก</button>
        {message && <p className="support-form-message" role="alert">{message}</p>}
      </form>
    );
  }

  return (
    <form className="support-suggestion-form" onSubmit={submitSuggestion}>
      <h3>แนะนำลิงก์สินค้า</h3>
      <p>
        ใช้ URL หน้าสินค้า Shopee Thailand แบบเต็ม เช่น
        <code>/product/ร้าน/สินค้า</code> ลิงก์ร้านค้าและลิงก์ย่อยังไม่รองรับ
      </p>
      <label htmlFor={urlId}>URL หน้าสินค้า</label>
      <input
        id={urlId}
        type="url"
        inputMode="url"
        placeholder="https://shopee.co.th/product/…/…"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        required
      />
      <button type="submit" disabled={status === 'working'}>ส่งให้ผู้ดูแลตรวจ</button>
      {message && <p className="support-form-message" role={status === 'error' ? 'alert' : 'status'}>{message}</p>}
    </form>
  );
}

export function SupportVenueCard({
  venue,
  onClose,
  closeButtonRef,
  memberAuth,
  onMemberLogin,
  onSubmitSuggestion,
}) {
  if (!venue) return null;
  const approvedSuggestions = Array.isArray(venue.approved_suggestions) ? venue.approved_suggestions : [];

  return (
    <aside className="support-venue-card" aria-labelledby="support-venue-heading">
      <header>
        <div>
          <p className="support-card-kicker">ข้อมูลสวนสัตว์และช่องทางภายนอก</p>
          <h2 id="support-venue-heading" tabIndex="-1">{venue.name}</h2>
          <p>{venue.region_label}</p>
        </div>
        <button ref={closeButtonRef} className="support-card-close" type="button" onClick={onClose}>ปิด</button>
      </header>

      {venue.image_path && (
        <figure className="support-card-image">
          <img src={venue.image_path} alt={`ภาพประกอบ ${venue.name}`} />
          <figcaption>
            {venue.image_author} · {venue.image_license} ·{' '}
            <a href={venue.image_source_url} target="_blank" rel="noreferrer">ต้นฉบับภาพ</a>
          </figcaption>
        </figure>
      )}

      <section className="support-link-section">
        <h3>ข้อมูลสถานที่อย่างเป็นทางการ</h3>
        <a href={venue.official_url} target="_blank" rel="noreferrer">เปิดเว็บไซต์ของสถานที่</a>
      </section>

      {venue.support_verified && venue.support_url && (
        <section className="support-link-section support-official">
          <h3>ช่องทางสนับสนุนอย่างเป็นทางการ</h3>
          <a href={venue.support_url} target="_blank" rel="noreferrer">
            {venue.support_label || 'ดูช่องทางสนับสนุน'}
          </a>
        </section>
      )}

      {(venue.external_product_url || approvedSuggestions.length > 0) && (
        <section className="support-link-section">
          <h3>ลิงก์สินค้าภายนอกที่ผ่านการคัดกรอง</h3>
          <p className="support-caution">การซื้อสินค้าทั่วไปไม่ได้หมายความว่ารายได้จะสนับสนุนสวนสัตว์</p>
          <ul>
            {venue.external_product_url && (
              <li><a href={venue.external_product_url} target="_blank" rel="noreferrer">{venue.external_product_label || 'เปิดหน้าสินค้าภายนอก'}</a></li>
            )}
            {approvedSuggestions.map((item) => (
              <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer">หน้าสินค้าที่ผู้ดูแลตรวจแล้ว</a></li>
            ))}
          </ul>
        </section>
      )}

      <p className="support-independence">{venue.independence_notice}</p>

      <details className="support-suggestion-disclosure">
        <summary>แนะนำลิงก์</summary>
        <MemberSuggestionForm
          venue={venue}
          memberAuth={memberAuth}
          onMemberLogin={onMemberLogin}
          onSubmitSuggestion={onSubmitSuggestion}
        />
      </details>
    </aside>
  );
}
