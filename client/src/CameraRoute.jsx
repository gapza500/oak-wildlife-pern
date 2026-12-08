import { useCallback, useEffect, useRef, useState } from 'react';
import './camera-route.css';
import SiteNavigation from './SiteNavigation';

const ANIMALS = {
  tiger: ['เสือโคร่ง', '🐯'], elephant: ['ช้าง', '🐘'],
  turtle: ['เต่าทะเล', '🐢'], dolphin: ['โลมา', '🐬'],
};
const clamp = (number, min, max) => Math.max(min, Math.min(max, number));

function paintDemo(context, width, height) {
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#18394b'); sky.addColorStop(.7, '#579483'); sky.addColorStop(1, '#315749');
  context.fillStyle = sky; context.fillRect(0, 0, width, height);
  context.fillStyle = '#ead18d'; context.beginPath(); context.arc(width * .77, height * .22, height * .08, 0, Math.PI * 2); context.fill();
  [[.52, '#41685e'], [.64, '#274f46'], [.76, '#173d32']].forEach(([base, color], layer) => {
    context.beginPath(); context.moveTo(0, height);
    for (let x = 0; x <= width; x += 8) context.lineTo(x, height * base + 24 * Math.sin(x / (120 - layer * 12) + layer));
    context.lineTo(width, height); context.closePath(); context.fillStyle = color; context.fill();
  });
  context.fillStyle = '#f3f6e9'; context.font = '600 21px system-ui'; context.textAlign = 'left'; context.fillText('AVENZOO  /  DEMO', 34, 42);
}

export default function CameraRoute() {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(0);
  const requestRef = useRef(0);
  const liveState = useRef({ animal: 'tiger', scale: 185, rotation: 0, x: .52, y: .65 });
  const [overlay, setOverlay] = useState(liveState.current);
  const [facing, setFacing] = useState('environment');
  const [cameraMode, setCameraMode] = useState('demo');
  const [status, setStatus] = useState('ฉากสาธิตพร้อมใช้ · กล้องยังปิดอยู่');
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => { liveState.current = overlay; }, [overlay]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    const video = videoRef.current;
    if (streamRef.current && video?.readyState >= 2 && video.videoWidth) {
      const ratio = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight);
      const width = video.videoWidth * ratio; const height = video.videoHeight * ratio;
      context.drawImage(video, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    } else paintDemo(context, canvas.width, canvas.height);
    const state = liveState.current;
    context.save(); context.translate(state.x * canvas.width, state.y * canvas.height);
    context.rotate(state.rotation * Math.PI / 180); context.textAlign = 'center'; context.textBaseline = 'middle';
    context.font = `${state.scale}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    context.fillText(ANIMALS[state.animal][1], 0, 0); context.restore();
  }, []);

  const stop = useCallback((message = 'กลับสู่ฉากสาธิต · กล้องปิดแล้ว') => {
    requestRef.current += 1; cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop()); streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraMode('demo'); setStatus(message); requestAnimationFrame(draw);
  }, [draw]);

  const animate = useCallback(() => {
    draw();
    if (streamRef.current && !document.hidden) frameRef.current = requestAnimationFrame(animate);
  }, [draw]);

  useEffect(draw, [draw, overlay]);
  useEffect(() => {
    const onVisibility = () => document.hidden && streamRef.current && stop('ปิดกล้องเมื่อออกจากหน้านี้เพื่อรักษาความเป็นส่วนตัว');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [stop]);
  useEffect(() => () => {
    requestRef.current += 1; cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  async function start() {
    if (cameraMode !== 'demo') return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) return setStatus('อุปกรณ์นี้เปิดกล้องไม่ได้ · ใช้ฉากสาธิตต่อได้');
    const token = ++requestRef.current; setCameraMode('requesting'); setStatus('กำลังขออนุญาตใช้กล้อง…');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (token !== requestRef.current || document.hidden) return stream.getTracks().forEach((track) => track.stop());
      streamRef.current = stream; videoRef.current.srcObject = stream; await videoRef.current.play();
      stream.getTracks().forEach((track) => track.addEventListener('ended', () => streamRef.current === stream && stop('กล้องหยุดทำงาน · กลับสู่ฉากสาธิต'), { once: true }));
      setCameraMode('live'); setStatus('กล้องทำงานในเครื่องนี้เท่านั้น · ไม่มีการอัปโหลดวิดีโอ'); animate();
    } catch (error) {
      stop(error?.name === 'NotAllowedError' ? 'ไม่ได้รับอนุญาตใช้กล้อง · ใช้ฉากสาธิตต่อได้' : 'เปิดกล้องไม่สำเร็จ · ใช้ฉากสาธิตต่อได้');
    }
  }

  function place(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setOverlay((state) => ({ ...state, x: clamp((event.clientX - rect.left) / rect.width, .12, .88), y: clamp((event.clientY - rect.top) / rect.height, .18, .82) }));
  }
  const move = (dx, dy) => setOverlay((state) => ({ ...state, x: clamp(state.x + dx, .12, .88), y: clamp(state.y + dy, .18, .82) }));
  function capture() {
    draw();
    canvasRef.current.toBlob((blob) => {
      if (!blob) return setStatus('สร้างภาพไม่สำเร็จ ลองอีกครั้ง');
      setPreviewUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob); });
      setStatus('สร้างภาพตัวอย่างแล้ว · ตรวจดูก่อนดาวน์โหลด');
    }, 'image/png');
  }

  return <main className="camera-route">
    <SiteNavigation />
    <header className="camera-heading"><p>AVENZOO · กล้องจำลอง</p><h1 data-route-title tabIndex="-1">วางสัตว์ 2 มิติในฉาก</h1><p>สัตว์เป็นโอเวอร์เลย์เพื่อการเรียนรู้ ไม่ใช่สัตว์จริงหรือข้อมูลตำแหน่งจริง วิดีโออยู่ในเบราว์เซอร์เท่านั้น</p></header>
    <div className="camera-studio">
      <section className="camera-view" aria-label="ฉากกล้องจำลอง">
        <canvas ref={canvasRef} width="960" height="640" onPointerUp={place} aria-label="ฉากพร้อมสัตว์สองมิติ กดหรือแตะเพื่อย้ายสัตว์" />
        <video ref={videoRef} muted playsInline hidden /><p role="status">{status}</p>
      </section>
      <section className="camera-tools" aria-label="เครื่องมือกล้อง">
        <div className="camera-button-row"><button className="camera-primary" onClick={start} disabled={cameraMode !== 'demo'}>เปิดกล้อง</button><button onClick={() => stop()} disabled={cameraMode === 'demo'}>ปิดกล้อง</button></div>
        <label>กล้อง<select value={facing} onChange={(event) => setFacing(event.target.value)} disabled={cameraMode !== 'demo'}><option value="environment">ด้านหลัง</option><option value="user">ด้านหน้า</option></select></label>
        <label>สัตว์<select value={overlay.animal} onChange={(event) => setOverlay({ ...overlay, animal: event.target.value })}>{Object.entries(ANIMALS).map(([value, item]) => <option key={value} value={value}>{item[0]}</option>)}</select></label>
        <label>ขนาด <output>{overlay.scale}px</output><input type="range" min="85" max="290" value={overlay.scale} onChange={(event) => setOverlay({ ...overlay, scale: Number(event.target.value) })} /></label>
        <label>หมุน <output>{overlay.rotation}°</output><input type="range" min="-45" max="45" value={overlay.rotation} onChange={(event) => setOverlay({ ...overlay, rotation: Number(event.target.value) })} /></label>
        <div className="camera-arrows" role="group" aria-label="ย้ายสัตว์"><button aria-label="ซ้าย" onClick={() => move(-.07, 0)}>←</button><button aria-label="ขึ้น" onClick={() => move(0, -.09)}>↑</button><button aria-label="ลง" onClick={() => move(0, .09)}>↓</button><button aria-label="ขวา" onClick={() => move(.07, 0)}>→</button></div>
        <button onClick={capture}>สร้างภาพตัวอย่าง PNG</button>
      </section>
    </div>
    {previewUrl && <section className="camera-preview"><h2>ตรวจภาพก่อนดาวน์โหลด</h2><img src={previewUrl} alt="ภาพตัวอย่างจากฉากและสัตว์สองมิติ" /><div className="camera-button-row"><button onClick={() => setPreviewUrl((old) => { URL.revokeObjectURL(old); return ''; })}>ถ่ายใหม่</button><a href={previewUrl} download="avenzoo-camera.png">ดาวน์โหลด PNG</a></div></section>}
  </main>;
}
