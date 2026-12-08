import { useEffect, useState } from 'react';

const initialVenue = {
  slug: 'chiang-mai',
  name: 'สวนสัตว์เชียงใหม่',
  region_label: 'เชียงใหม่',
  latitude: '18.811',
  longitude: '98.947',
  official_url: 'https://chiangmai.zoothailand.org/',
  support_url: '',
  support_label: '',
  external_product_url: '',
  external_product_label: '',
  image_author: '',
  image_license: '',
  image_source_url: '',
};

async function api(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.error || 'REQUEST_FAILED');
  return body;
}

export default function CuratorPage() {
  const [session, setSession] = useState(null);
  const [venue, setVenue] = useState(initialVenue);
  const [pending, setPending] = useState([]);
  const [imageData, setImageData] = useState('');
  const [message, setMessage] = useState('');

  async function refresh() {
    const next = await api('/api/curator/session');
    setSession(next);
    if (next.authenticated) {
      const suggestions = await api('/api/curator/suggestions');
      setPending(suggestions.suggestions);
    }
  }

  useEffect(() => {
    refresh().catch(() => setSession({ authenticated: false }));
  }, []);

  async function login(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const next = await api('/api/curator/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          username: form.get('username'),
          password: form.get('password'),
        }),
      });
      setSession(next);
      setMessage('เข้าสู่ระบบผู้ดูแลแล้ว');
      const suggestions = await api('/api/curator/suggestions');
      setPending(suggestions.suggestions);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function readImage(event) {
    const file = event.target.files?.[0];
    if (!file) {
      setImageData('');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setMessage('ใช้ไฟล์ PNG, JPEG หรือ WebP ขนาดไม่เกิน 2 MB');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageData(String(reader.result));
    reader.readAsDataURL(file);
  }

  async function createVenue(event) {
    event.preventDefault();
    try {
      const result = await api('/api/support-venues', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-csrf-token': session.csrf,
        },
        body: JSON.stringify({ ...venue, image_data_url: imageData || null }),
      });
      setMessage(`บันทึก ${result.venue.name} แล้ว`);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function approve(id) {
    try {
      await api(`/api/curator/suggestions/${id}/approve`, {
        method: 'POST',
        headers: { 'x-csrf-token': session.csrf },
      });
      setPending((items) => items.filter((item) => item.id !== id));
      setMessage('อนุมัติลิงก์แล้ว');
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (!session) {
    return (
      <main className="curator-page">
        <p>กำลังตรวจสอบเซสชัน…</p>
      </main>
    );
  }

  if (!session.authenticated) {
    return (
      <main className="curator-page">
        <a href="/preview/exhibit/">← กลับนิทรรศการ</a>
        <h1>จัดการจุดสนับสนุน</h1>
        <p>ไม่มีการสมัครสาธารณะ บัญชีนี้ตั้งค่าจาก environment ของเซิร์ฟเวอร์</p>
        <form className="curator-form" onSubmit={login}>
          <label>
            ชื่อผู้ใช้
            <input name="username" autoComplete="username" required />
          </label>
          <label>
            รหัสผ่าน
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button type="submit">เข้าสู่ระบบ</button>
        </form>
        {message && <p role="status">{message}</p>}
      </main>
    );
  }

  return (
    <main className="curator-page">
      <a href="/preview/exhibit/">← กลับนิทรรศการ</a>
      <h1>จัดการจุดสนับสนุน</h1>
      <p>เข้าสู่ระบบเป็น {session.username}</p>

      <section>
        <h2>ลิงก์รอตรวจ</h2>
        {pending.length === 0 ? (
          <p>ไม่มีลิงก์รอตรวจ</p>
        ) : (
          pending.map((item) => (
            <article className="pending-link" key={item.id}>
              <strong>{item.venue_name}</strong>
              <a href={item.suggested_url} target="_blank" rel="noreferrer">
                เปิดลิงก์ที่เสนอ
              </a>
              <button type="button" onClick={() => approve(item.id)}>
                อนุมัติให้แสดง
              </button>
            </article>
          ))
        )}
      </section>

      <form className="curator-form" onSubmit={createVenue}>
        <h2>เพิ่มจุดสวนสัตว์</h2>
        {Object.entries(venue).map(([key, value]) => (
          <label key={key}>
            {key.replaceAll('_', ' ')}
            <input
              type={['latitude', 'longitude'].includes(key) ? 'number' : 'text'}
              step="any"
              value={value}
              required={['slug', 'name', 'region_label', 'latitude', 'longitude', 'official_url'].includes(key)}
              onChange={(event) => setVenue({ ...venue, [key]: event.target.value })}
            />
          </label>
        ))}
        <label>
          ภาพที่ตรวจสิทธิ์แล้ว (ไม่เกิน 2 MB)
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={readImage}
          />
        </label>
        <button type="submit">บันทึกจุด</button>
      </form>

      {message && <p role="status">{message}</p>}
    </main>
  );
}
