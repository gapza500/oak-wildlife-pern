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
      <span aria-hidden="true">+</span>
      {enabled ? '��͹�شʹѺʹع�ǹ�ѵ��' : '�٨شʹѺʹع�ǹ�ѵ��'}
    </button>
  );
}

export function SupportVenuePins({ venues, selectedId, projectPoint, onSelect }) {
  return (
    <div className="support-venue-pins" aria-label="�ش�������ǹ�ѵ����ʹѺʹع��">
      {venues.map((venue) => {
        const point = projectPoint(venue);
        return (
          <button
            className="support-venue-pin"
            key={venue.id}
            type="button"
            style={{ '--support-x': `${point.x}%`, '--support-y': `${point.y}%` }}
            aria-label={`�Դ������ ${venue.name} ${venue.region_label}`}
            aria-pressed={selectedId === venue.id}
            onClick={(event) => onSelect(venue, event.currentTarget)}
          >
            <span className="support-pin-mark" aria-hidden="true">�ǹ�ѵ��</span>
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
      setMessage(error.message || '�������к���������');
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
      setMessage('�Ѻ�ԧ������ ��Ш��ѧ����ʴ�����Ҹ�óШ����Ҽ����Ũе�Ǩ');
    } catch (error) {
      setStatus('error');
      setMessage(error.message || '���ԧ����������');
    }
  }

  if (!memberAuth?.authenticated) {
    return (
      <form className="support-suggestion-form" onSubmit={logIn}>
        <h3>�������к������й��ԧ��</h3>
        <p>�ѭ����Ҫԡ������й��� ������ͧ�繼�����</p>
        <label htmlFor={usernameId}>���ͼ����</label>
        <input
          id={usernameId}
          autoComplete="username"
          value={credentials.username}
          onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
          required
        />
        <label htmlFor={passwordId}>���ʼ�ҹ</label>
        <input
          id={passwordId}
          type="password"
          autoComplete="current-password"
          value={credentials.password}
          onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
          required
        />
        <button type="submit" disabled={status === 'working'}>�������к���Ҫԡ</button>
        {message && <p className="support-form-message" role="alert">{message}</p>}
      </form>
    );
  }

  return (
    <form className="support-suggestion-form" onSubmit={submitSuggestion}>
      <h3>�й��ԧ���Թ���</h3>
      <p>
        �� URL ˹���Թ��� Shopee Thailand Ẻ��� ��
        <code>/product/��ҹ/�Թ���</code> �ԧ����ҹ�������ԧ������ѧ����ͧ�Ѻ
      </p>
      <label htmlFor={urlId}>URL ˹���Թ���</label>
      <input
        id={urlId}
        type="url"
        inputMode="url"
        placeholder="https://shopee.co.th/product/�/�"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        required
      />
      <button type="submit" disabled={status === 'working'}>���������ŵ�Ǩ</button>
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
          <p className="support-card-kicker">�������ǹ�ѵ����Ъ�ͧ�ҧ��¹͡</p>
          <h2 id="support-venue-heading" tabIndex="-1">{venue.name}</h2>
          <p>{venue.region_label}</p>
        </div>
        <button ref={closeButtonRef} className="support-card-close" type="button" onClick={onClose}>�Դ</button>
      </header>

      {venue.image_path && (
        <figure className="support-card-image">
          <img src={venue.image_path} alt={`�Ҿ��Сͺ ${venue.name}`} />
          <figcaption>
            {venue.image_author} ? {venue.image_license} ?{' '}
            <a href={venue.image_source_url} target="_blank" rel="noreferrer">�鹩�Ѻ�Ҿ</a>
          </figcaption>
        </figure>
      )}

      <section className="support-link-section">
        <h3>������ʶҹ������ҧ�繷ҧ���</h3>
        <a href={venue.official_url} target="_blank" rel="noreferrer">�Դ���䫵�ͧʶҹ���</a>
      </section>

      {venue.support_verified && venue.support_url && (
        <section className="support-link-section support-official">
          <h3>��ͧ�ҧʹѺʹع���ҧ�繷ҧ���</h3>
          <a href={venue.support_url} target="_blank" rel="noreferrer">
            {venue.support_label || '�٪�ͧ�ҧʹѺʹع'}
          </a>
        </section>
      )}

      {(venue.external_product_url || approvedSuggestions.length > 0) && (
        <section className="support-link-section">
          <h3>�ԧ���Թ�����¹͡����ҹ��äѴ��ͧ</h3>
          <p className="support-caution">��ë����Թ��ҷ������������¤������������ʹѺʹع�ǹ�ѵ��</p>
          <ul>
            {venue.external_product_url && (
              <li><a href={venue.external_product_url} target="_blank" rel="noreferrer">{venue.external_product_label || '�Դ˹���Թ�����¹͡'}</a></li>
            )}
            {approvedSuggestions.map((item) => (
              <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer">˹���Թ��ҷ������ŵ�Ǩ����</a></li>
            ))}
          </ul>
        </section>
      )}

      <p className="support-independence">{venue.independence_notice}</p>

      <details className="support-suggestion-disclosure">
        <summary>�й��ԧ��</summary>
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

