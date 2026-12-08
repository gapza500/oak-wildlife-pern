import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  COUNTRY_BORDER_PATHS,
  SEA_LABELS,
  STATION_ANCHORS,
  projectGeoPoint,
} from './mapProjection';
import CuratorPage from './CuratorPage';
import { SupportLayerToggle, SupportVenueCard, SupportVenuePins } from './SupportShopUI';
import AvenzooFeatureRouter from './AvenzooRoutes';
import HomeRoute from './HomeRoute';
import CameraRoute from './CameraRoute';
import VisitorInfoRoutes from './VisitorInfoRoutes';
import CommunityRoutes from './CommunityRoutes';
import SiteNavigation from './SiteNavigation';

const zoneNames = {
  wildlife: 'ภาพรวมสัตว์ป่าไทย',
  awareness: 'พฤติกรรมที่ทำร้ายสัตว์โดยไม่รู้ตัว',
};

// React Router can remount App while history is traversed. Keep the one pending
// map-focus handoff at module scope so the route adapter, rather than a timer,
// owns the transition. The DOM opener is used only while it is still connected;
// a route slug always provides the durable station fallback.
let pendingMapFocus = null;

// จุดเหล่านี้คือสถานีเล่าเรื่องระดับพื้นที่ ไม่ใช่พิกัดพบสัตว์
/* C6 legacy percentage positions are retained only as migration context.
const stationMetaLegacy = {
  'camera-tower': { code: 'A1', region: 'ป่าตะวันออก', short: 'เสือ · กล้องป่า', x: 72, y: 38 },
  seagrass: { code: 'A2', region: 'ชายฝั่งอันดามัน', short: 'พะยูน · หญ้าทะเล', x: 35, y: 71, featured: true },
  'songkhla-dolphin': { code: 'A3', region: 'ทะเลสาบสงขลา', short: 'โลมา · ทะเลสาบ', x: 72, y: 80, labelSide: 'left' },
  'rest-table': { code: 'B1', region: 'ชายป่าเขาใหญ่', short: 'ลิง · อาหารจากคน', x: 49, y: 30, featured: true, labelSide: 'left' },
  'dark-beach': { code: 'B2', region: 'ชายฝั่งตะวันตก', short: 'เต่า · แสงชายหาด', x: 31, y: 84, labelSide: 'left' },
  'elephant-road': { code: 'B3', region: 'แนวป่าตะวันออก', short: 'ช้าง · ถนนป่า', x: 68, y: 21, labelSide: 'left' },
};
*/

// C7 uses one coordinate source and one projection for rendering and QA.
// These are public place anchors, never wildlife occurrence coordinates.
const stationMeta = STATION_ANCHORS;

function MapScene({ exhibits, onOpen, activeSlug, activeDetail, buttonRefs, support }) {
  const mapStops = exhibits.filter((exhibit) => stationMeta[exhibit.slug]);

  return (
    <section className="map-stage" aria-labelledby="map-title">
      <SiteNavigation tone="dark" />
      <header className="stage-heading">
        <h1 id="map-title" data-route-title tabIndex="-1">อ่านประเทศไทย<br /><span className="no-break">จากถิ่นที่อยู่</span></h1>
        <p>ป่า น้ำจืด และชายฝั่ง คือจุดเริ่มของเรื่องแต่ละเรื่อง</p>
      </header>

      <div className="atlas" aria-label="แผนที่นิทรรศการบนภูมิประเทศไทย">
        <img
          className="relief-map"
          src="/preview/exhibit/images/thailand-natural-earth-c7.png"
          alt="ภาพภูมิประเทศไทยและภูมิภาคข้างเคียง แยกพื้นดินสีเขียวจากทะเลสีน้ำเงินตามเส้นชายฝั่ง"
        />

        <svg className="country-borders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {COUNTRY_BORDER_PATHS.map((pathData, index) => <path d={pathData} key={index} />)}
        </svg>

        {SEA_LABELS.map((sea) => {
          const point = projectGeoPoint(sea);
          return (
            <span
              className="sea-label"
              key={sea.label}
              style={{ '--sea-x': `${point.x}%`, '--sea-y': `${point.y}%` }}
              aria-hidden="true"
            >
              {sea.label}
            </span>
          );
        })}

        <div className="stations" aria-label="สถานีจัดแสดงหกจุด">
          {mapStops.map((exhibit) => {
            const meta = stationMeta[exhibit.slug];
            const point = projectGeoPoint(meta);
            const displayOffset = meta.displayOffset || { x: 0, y: 0 };
            const anchorLineLength = Math.hypot(displayOffset.x, displayOffset.y);
            const anchorLineAngle = Math.atan2(-displayOffset.y, -displayOffset.x) * (180 / Math.PI);
            return (
              <button
                className={`station station-${exhibit.zone}${meta.featured ? ' station-featured' : ''}${meta.side === 'left' ? ' station-label-left' : ''}`}
                key={exhibit.slug}
                ref={(node) => { buttonRefs.current[exhibit.slug] = node; }}
                type="button"
                style={{
                  '--station-x': `${point.x}%`,
                  '--station-y': `${point.y}%`,
                  '--offset-x': `${displayOffset.x}px`,
                  '--offset-y': `${displayOffset.y}px`,
                  '--anchor-line-length': `${anchorLineLength}px`,
                  '--anchor-line-angle': `${anchorLineAngle}deg`,
                }}
                data-latitude={meta.latitude}
                data-longitude={meta.longitude}
                data-projected-x={point.x.toFixed(4)}
                data-projected-y={point.y.toFixed(4)}
                data-exhibit-slug={exhibit.slug}
                data-offset-x={displayOffset.x}
                data-offset-y={displayOffset.y}
                aria-label={`${meta.code} ${meta.region}: ${exhibit.title}`}
                aria-current={activeSlug === exhibit.slug ? 'true' : undefined}
                onClick={(event) => onOpen(exhibit.slug, event.currentTarget)}
              >
                <span className="station-origin" aria-hidden="true" />
                <span className="station-anchor-line" aria-hidden="true" />
                <span className="station-pulse" aria-hidden="true" />
                <span className="station-code">{meta.code}</span>
                <span className="station-leader" aria-hidden="true" />
                <span className="station-name"><small>{meta.region}</small><strong>{meta.short}</strong></span>
              </button>
            );
          })}
        </div>

        {support.enabled && (
          <SupportVenuePins
            venues={support.venues}
            selectedId={support.selected?.id}
            projectPoint={projectGeoPoint}
            onSelect={support.onSelect}
          />
        )}

        <p className="map-caption">Natural Earth 1:10m</p>
      </div>

      <div className="stage-tools">
        <div className="zone-key" aria-label="คำอธิบายประเภทสถานี">
          <span><i className="key-a" /> A หลักฐานสัตว์ป่า</span>
          <span><i className="key-b" /> B พฤติกรรมคน</span>
        </div>
      </div>

      <div className="map-utilities">
        <nav className="exhibit-directory" aria-label="รายการจัดแสดงทั้ง 6 จุด">
          <p className="directory-title">รายการจัดแสดง</p>
          <ol>
            {exhibits.map((exhibit) => (
              <li key={exhibit.slug}>
                <button type="button" onClick={(event) => onOpen(exhibit.slug, event.currentTarget)}>
                  {stationMeta[exhibit.slug]?.code} · {exhibit.short_label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <SupportLayerToggle enabled={support.enabled} onChange={support.onToggle} />
      </div>

      <footer className="map-attribution" aria-label="เครดิตและขอบเขตแผนที่">
        <span>Natural Earth 1:10m · ผังนิทรรศการสมมติ ไม่ใช่ข้อมูลการพบสัตว์หรือพิกัดสัตว์</span>
        <span className="position-sources">ที่มาตำแหน่ง: {Object.values(stationMeta).map((meta, index) => (
          <span key={meta.code}>{index > 0 ? ' · ' : ''}<a href={meta.sourceUrl} target="_blank" rel="noreferrer">{meta.code}</a></span>
        ))}</span>
        {activeDetail && (
          <span className="active-story-sources">
            <span>{activeDetail.evidence_note}</span>
            <span>
              แหล่งข้อมูล: {activeDetail.sources.map((source, index) => (
                <span key={`${source.url}-${source.label}`}>
                  {index > 0 ? ' · ' : ''}<a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
                </span>
              ))}
            </span>
          </span>
        )}
      </footer>
    </section>
  );
}

function ExhibitPanel({ detail, loadingDetail, detailError, onClose, panelRef }) {
  // Photo sources follow evidence sources in the database. Use the final credited
  // image so an exhibit that replaces its artwork cannot inherit an old caption.
  const photoSource = detail?.sources.filter((source) => source.photographer || source.license).at(-1);

  return (
    <aside className={`exhibit-panel${detail || loadingDetail || detailError ? ' panel-open' : ''}`} ref={panelRef} aria-live="polite">
      {detail && (
        <article className="exhibit-story">
          <div className="panel-topline">
            <p className="eyebrow">{zoneNames[detail.zone]}</p>
            <button className="close-button" type="button" onClick={onClose} aria-label="ปิดรายละเอียดและกลับสู่แผนที่">ปิด</button>
          </div>
          <p className="place-kicker">{stationMeta[detail.slug]?.region}</p>
          <h2 tabIndex="-1" id="story-heading">{detail.title}</h2>

          <figure className="story-image">
            <img src={detail.image_path} alt={detail.image_alt} />
            <figcaption>
              {photoSource
                ? <>ภาพประกอบ: {photoSource.photographer || photoSource.label} · {photoSource.license || photoSource.location_note}</>
                : 'ภาพประกอบจากแหล่งอ้างอิงของนิทรรศการ'}
            </figcaption>
          </figure>

          <p className="story-question">{detail.question}</p>
          {detail.display_facts?.length > 0 && (
            <section className="fact-strip" aria-label={detail.facts_context || 'ตัวเลขสำคัญ'}>
              {detail.facts_context && <p>{detail.facts_context}</p>}
              <div>
                {detail.display_facts.map((fact) => (
                  <article key={`${fact.label}-${fact.value}`}>
                    <small>{fact.label}</small>
                    <strong>{fact.value}</strong>
                    {fact.note && <span>{fact.note}</span>}
                  </article>
                ))}
              </div>
            </section>
          )}
          <p className="story-body">{detail.story}</p>
          {detail.action_text && (
            <section className="action-note">
              <h3>สิ่งที่ทำได้</h3>
              <p>{detail.action_text}</p>
            </section>
          )}
        </article>
      )}

      {loadingDetail && <p className="panel-status">กำลังเปิดเรื่องจาก PostgreSQL…</p>}
      {detailError && (
        <div className="panel-error" role="alert">
          <h2>เปิดเรื่องนี้ไม่ได้</h2>
          <p>{detailError}</p>
          <button type="button" onClick={onClose}>กลับแผนที่</button>
        </div>
      )}
    </aside>
  );
}

export default function App() {
  const location = useLocation();
  // Keep one mounted App instance while the URL changes so route history and
  // focus-return refs have one owner across Router versions.
  const slug = location.pathname.match(/^(?:\/preview\/exhibit)?\/exhibits\/([^/]+)$/)?.[1];
  const navigate = useNavigate();
  const [exhibits, setExhibits] = useState([]);
  const [listError, setListError] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [supportVenues, setSupportVenues] = useState([]);
  const [supportEnabled, setSupportEnabled] = useState(false);
  const [selectedSupport, setSelectedSupport] = useState(null);
  const [memberAuth, setMemberAuth] = useState({ authenticated: false });
  const buttonRefs = useRef({});
  const panelRef = useRef(null);
  const activeDetailSlug = useRef(slug || null);
  const openerBySlug = useRef({});
  const supportOpener = useRef(null);
  const pendingSupportFocus = useRef(false);

  const validSlug = useMemo(() => exhibits.some((item) => item.slug === slug), [exhibits, slug]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/exhibits')
      .then((response) => {
        if (!response.ok) throw new Error('API ไม่พร้อม');
        return response.json();
      })
      .then((payload) => { if (!cancelled) setExhibits(payload.exhibits); })
      .catch(() => { if (!cancelled) setListError('โหลดแผนที่นิทรรศการจากฐานข้อมูลไม่ได้ กรุณาลองใหม่'); });
    return () => { cancelled = true; };
  }, []);

  // Refresh the member CSRF state when returning from the dedicated login route.
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/support-venues').then((response) => response.ok ? response.json() : { venues: [] }),
      fetch('/api/member/session', { credentials: 'same-origin' }).then((response) => response.ok ? response.json() : { authenticated: false }),
    ]).then(([venues, session]) => {
      if (!cancelled) {
        setSupportVenues(venues.venues || []);
        setMemberAuth(session);
      }
    });
    return () => { cancelled = true; };
  }, [location.pathname]);

  useEffect(() => {
    if (!slug) {
      setDetail(null);
      setDetailError('');
      return undefined;
    }

    let cancelled = false;
    setLoadingDetail(true);
    setDetail(null);
    setDetailError('');
    fetch(`/api/exhibits/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        if (response.status === 404) throw new Error('ไม่พบจุดจัดแสดงนี้');
        if (!response.ok) throw new Error('API หรือฐานข้อมูลไม่พร้อม');
        return response.json();
      })
      .then((payload) => {
        if (cancelled) return;
        setDetail(payload.exhibit);
      })
      .catch((error) => { if (!cancelled) setDetailError(error.message); })
      .finally(() => { if (!cancelled) setLoadingDetail(false); });
    return () => { cancelled = true; };
  }, [slug]);

  // Return focus only after React has committed the map and its callback refs.
  // This covers Close, Escape, browser Back, and a reloaded direct link without
  // relying on an arbitrary animation-frame or timeout race.
  useLayoutEffect(() => {
    if (slug) {
      activeDetailSlug.current = slug;
      return;
    }

    const stateSlug = location.state?.returnFocusSlug;
    // A map history entry can retain an older Close target. The live transition
    // and current detail route are authoritative; serialized state is only the
    // reload/remount fallback for a direct link with no connected opener.
    const targetSlug = pendingMapFocus?.slug || activeDetailSlug.current || stateSlug;
    if (!targetSlug || exhibits.length === 0) return;

    const pendingOpener = pendingMapFocus?.slug === targetSlug ? pendingMapFocus.opener : null;
    const rememberedOpener = openerBySlug.current[targetSlug];
    const target = (pendingOpener?.isConnected && pendingOpener)
      || (rememberedOpener?.isConnected && rememberedOpener)
      || buttonRefs.current[targetSlug]
      || document.querySelector(`.station[data-exhibit-slug="${targetSlug}"]`);

    if (!target?.isConnected) return;
    target.focus({ preventScroll: true });
    if (document.activeElement === target) {
      pendingMapFocus = null;
      activeDetailSlug.current = null;
    }
  }, [exhibits, location.key, location.state, slug]);

  // Focus only after React has committed the requested story. A fast local API can
  // otherwise resolve before the heading exists, leaving focus on the map control.
  useLayoutEffect(() => {
    if (!detail || detail.slug !== slug) return undefined;
    document.getElementById('story-heading')?.focus({ preventScroll: true });
    if (window.matchMedia('(max-width: 820px)').matches) panelRef.current?.scrollIntoView({ block: 'start' });
    return undefined;
  }, [detail, slug]);

  useLayoutEffect(() => {
    if (selectedSupport || !pendingSupportFocus.current) return;
    if (supportOpener.current?.isConnected) supportOpener.current.focus({ preventScroll: true });
    pendingSupportFocus.current = false;
  }, [selectedSupport]);

  function openExhibit(nextSlug, opener) {
    const actualOpener = opener || buttonRefs.current[nextSlug] || null;
    activeDetailSlug.current = nextSlug;
    openerBySlug.current[nextSlug] = actualOpener;
    pendingMapFocus = { slug: nextSlug, opener: actualOpener };
    navigate(`/exhibits/${nextSlug}`, {
      state: { fromMap: true, returnFocusSlug: nextSlug },
    });
  }

  function closeExhibit() {
    const closingSlug = slug;
    if (!closingSlug) return;
    pendingMapFocus = {
      slug: closingSlug,
      opener: openerBySlug.current[closingSlug] || null,
    };
    navigate('/', {
      replace: true,
      state: { returnFocusSlug: closingSlug, returnFocusReason: 'close' },
    });
  }

  function openSupport(venue, opener) {
    supportOpener.current = opener;
    setSelectedSupport(venue);
  }

  function closeSupport() {
    pendingSupportFocus.current = true;
    setSelectedSupport(null);
  }

  async function memberLogin(credentials) {
    const response = await fetch('/api/member/login', {
      method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(credentials),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'LOGIN_FAILED');
    setMemberAuth(payload);
  }

  async function submitSuggestion({ venueId, url }) {
    const response = await fetch(`/api/support-venues/${venueId}/suggestions`, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json', 'x-csrf-token': memberAuth.csrf },
      body: JSON.stringify({ url }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'SUGGESTION_FAILED');
    return payload;
  }

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape' && slug) closeExhibit();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  if (location.pathname === '/home') return <HomeRoute />;
  if (location.pathname === '/ar') return <CameraRoute />;
  if (location.pathname === '/curator') return <CuratorPage />;
  if (['/animals', '/quiz', '/passport'].includes(location.pathname)) {
    return <AvenzooFeatureRouter pathname={location.pathname} />;
  }
  if (['/activities', '/showtime', '/tickets'].includes(location.pathname)) {
    return <VisitorInfoRoutes pathname={location.pathname} />;
  }
  if (['/more', '/membership', '/adopt', '/login'].includes(location.pathname)) {
    return <CommunityRoutes pathname={location.pathname} />;
  }

  return (
    <main className={`app-shell${slug ? ' has-detail' : ''}`}>
      {listError ? (
        <section className="fatal-error" role="alert">
          <h1>เปิดแผนที่ไม่ได้</h1>
          <p>{listError}</p>
          <button type="button" onClick={() => window.location.reload()}>ลองใหม่</button>
        </section>
      ) : (
        <>
          <MapScene
            exhibits={exhibits}
            onOpen={openExhibit}
            activeSlug={validSlug ? slug : null}
            activeDetail={detail}
            buttonRefs={buttonRefs}
            support={{
              venues: supportVenues,
              enabled: supportEnabled,
              selected: selectedSupport,
              onToggle: (enabled) => { setSupportEnabled(enabled); if (!enabled) setSelectedSupport(null); },
              onSelect: openSupport,
            }}
          />
          <ExhibitPanel detail={detail} loadingDetail={loadingDetail} detailError={detailError} onClose={closeExhibit} panelRef={panelRef} />
          <SupportVenueCard
            venue={selectedSupport}
            onClose={closeSupport}
            memberAuth={memberAuth}
            onMemberLogin={memberLogin}
            onSubmitSuggestion={submitSuggestion}
          />
        </>
      )}
    </main>
  );
}
