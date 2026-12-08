import { Link } from 'react-router-dom';
import SiteNavigation from './SiteNavigation';
import './home-route.css';

const destinations = [
  { number: '01', href: '/', title: 'เปิดแผนที่นิทรรศการ', detail: 'เลือกหกสถานีจากหลักฐานและพฤติกรรมคน', primary: true },
  { number: '02', href: '/animals', title: 'ค้นเรื่องสัตว์', detail: 'ค้นและกรองเรื่องจากข้อมูลนิทรรศการ' },
  { number: '03', href: '/ar', title: 'กล้องจำลอง 2 มิติ', detail: 'วางภาพสัตว์ในฉากบนอุปกรณ์ของคุณ' },
  { number: '04', href: '/quiz', title: 'ทบทวนความเข้าใจ', detail: 'ตอบคำถามการอ่านหลักฐานโดยไม่เก็บบัญชี' },
  { number: '05', href: '/passport', title: 'สมุดเยี่ยมชมดิจิทัล', detail: 'บันทึกสถานีที่คุณเปิดดูไว้ในเบราว์เซอร์นี้' },
  { number: '06', href: '/more', title: 'ดูความคืบหน้าทั้งหมด', detail: 'รวมการเยี่ยมชมและกิจกรรมในเครื่องนี้' },
];

export default function HomeRoute() {
  return <main className="avenzoo-home" id="main" tabIndex="-1">
    <a className="home-skip" href="#home-destinations">ข้ามไปยังรายการสำรวจ</a>
    <SiteNavigation />
    <section className="home-hero" aria-labelledby="home-title">
      <figure className="home-scene">
        <img src="/preview/exhibit/images/nong-phak-chi.jpg" alt="หอสังเกตการณ์และทุ่งหญ้าที่หนองผักชี เขาใหญ่" />
        <figcaption>หอสังเกตการณ์หนองผักชี · เขาใหญ่</figcaption>
      </figure>
      <div className="home-intro">
        <p className="home-kicker">จากผืนป่าถึงชายฝั่ง</p>
        <h1 id="home-title" data-route-title tabIndex="-1">สำรวจ<br />สัตว์ป่าไทย</h1>
        <p className="home-lede">เลือกสถานี อ่านหลักฐาน และสังเกตว่าการกระทำของคนสัมพันธ์กับสัตว์ป่าอย่างไร ทุกส่วนเป็นการเรียนรู้ ไม่ใช่เกมหรือข้อมูลตำแหน่งสัตว์จริง</p>
        <ol className="home-journey" aria-label="เส้นทางแนะนำ">
          <li><strong>01</strong><span>เลือกพื้นที่บนแผนที่</span></li>
          <li><strong>02</strong><span>เปิดหลักฐานของสถานี</span></li>
          <li><strong>03</strong><span>กลับมาดูสิ่งที่สำรวจแล้ว</span></li>
        </ol>
        <nav id="home-destinations" className="home-destinations" aria-label="เลือกสิ่งที่ต้องการสำรวจ">
          {destinations.map((destination) => <Link className={`home-destination${destination.primary ? ' is-primary' : ''}`} to={destination.href} key={destination.href}>
            <span className="home-step" aria-hidden="true">{destination.number}</span>
            <span><strong>{destination.title}</strong><small>{destination.detail}</small></span>
            <span aria-hidden="true">→</span>
          </Link>)}
        </nav>
      </div>
    </section>
    <details className="home-wayfinding"><summary>นิทรรศการนี้มีอะไรบ้าง?</summary><div><p><strong>ภาพรวมสัตว์ป่าไทย</strong> อ่านร่องรอยจากกล้องป่า หญ้าทะเล และทะเลสาบ โดยไม่ตีความการตรวจพบเป็นจำนวนประชากร</p><p><strong>พฤติกรรมที่ทำร้ายสัตว์โดยไม่รู้ตัว</strong> สำรวจอาหารจากคน แสงชายหาด และความปลอดภัยบนถนนป่า</p></div></details>
    <footer>แผนที่เป็นผังนิทรรศการสมมติ ไม่ใช่จุดนำทางไปหาสัตว์</footer>
  </main>;
}
