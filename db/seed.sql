INSERT INTO exhibits
  (slug, zone, title, short_label, question, story, action_text, evidence_note, image_path, image_alt, map_region, sort_order)
VALUES
  ('camera-tower', 'wildlife', 'หอกล้องป่า · เสือโคร่งทับลาน', 'หอกล้องป่า', 'เห็นบ่อยขึ้น แปลว่ามีมากขึ้นไหม?',
   'ปี 2558 กล้องตรวจพบ 131 ครั้ง จาก 3,636 คืนกล้อง; ปี 2559 ตรวจพบ 493 ครั้ง จาก 10,784 คืนกล้อง. เมื่อปรับตามความพยายามสำรวจคือ 3.60 และ 4.57 ครั้งต่อ 100 คืนกล้อง.',
   NULL, 'ครั้งที่กล้องบันทึกได้ไม่ใช่จำนวนเสือ และข้อมูลสองปีนี้ไม่พอให้สรุปว่าประชากรเพิ่ม.',
   '/preview/exhibit/images/nong-phak-chi.jpg', 'หอสังเกตการณ์ไม้ในแนวป่าและทางดิน', 'forest', 1),
  ('seagrass', 'wildlife', 'ทุ่งหญ้าทะเล · พะยูน', 'ทุ่งหญ้าทะเล', 'พะยูนอยู่ที่ไหน และทำไมผืนหญ้าสำคัญ?',
   'กรมทรัพยากรทางทะเลและชายฝั่งรายงานผลสำรวจปีงบประมาณ 2567: ประมาณ 231 ตัวฝั่งอันดามัน และประมาณ 36 ตัวฝั่งอ่าวไทย รวมประมาณ 267 ตัวในชุดสำรวจนั้น.',
   NULL, 'เป็นผลสำรวจในช่วงนั้น ไม่ใช่ยอดปัจจุบัน และไม่ใช่หลักฐานเชิงสาเหตุรายตัว.',
   '/preview/exhibit/images/dugong-marsa-alam.jpg', 'พะยูนว่ายเหนือพื้นทะเลที่มีหญ้าทะเล', 'coast', 2),
  ('songkhla-dolphin', 'wildlife', 'ท่าน้ำทะเลสาบ · โลมาอิรวดี', 'ท่าน้ำทะเลสาบ', 'สำรวจพบกับประเมิน ต่างกันอย่างไร?',
   'ทะเลสาบสงขลาตอนบน: ปี 2566 สำรวจพบ 7 ตัว; ปี 2567 ประเมินว่าอาจมี 11–18 ตัวจากหลักฐานคนละแบบ.',
   NULL, 'แยกคำว่า “สำรวจพบ” กับ “ประเมิน” และไม่ต่อเส้นเป็นแนวโน้มประชากรฟื้น.',
   '/preview/exhibit/images/irrawaddy-dolphin.jpg', 'โลมาอิรวดีกำลังกระโดดเหนือผิวน้ำ', 'lake', 3),
  ('rest-table', 'awareness', 'โต๊ะพัก · ให้อาหารโดยไม่ตั้งใจ', 'โต๊ะพัก', 'เศษขนมชิ้นเล็ก หายไปจากระบบนิเวศจริงหรือ?',
   'เศษขนมและถังขยะเปิดอาจกลายเป็นอาหารจากคน ทำให้สัตว์กลับมาหาอาหารและคุ้นกับคน.',
   'ไม่ป้อนสัตว์ป่า เก็บเศษและบรรจุภัณฑ์ ใส่ถังที่ปิดได้หรือเก็บกลับ.',
   'ภาพลานกิจกรรมเป็นภาพพื้นที่คน ไม่ใช่ภาพเหตุการณ์ให้อาหารสัตว์.',
   '/preview/exhibit/images/dusit-activities.jpg', 'ลานกิจกรรมมีหลังคาร่มเงาและพื้นที่พักของคน', 'threshold', 4),
  ('dark-beach', 'awareness', 'ชายหาดมืด · สัตว์กับแสงแฟลช', 'ชายหาดมืด', 'แสงของเราเปลี่ยนทางของลูกเต่าได้ไหม?',
   'แสงคนอาจรบกวนทิศทางของลูกเต่า. ปีงบประมาณ 2566 รายงาน 799 รังของเต่าทะเลรวมทุกชนิดที่สำรวจ ในนั้นเป็นมะเฟือง 14 รัง.',
   'ไม่ใช้แฟลชหรือส่องไฟตรงตัว ไม่ข้ามแนวกั้น และทำตามเจ้าหน้าที่.',
   'รังไม่ใช่จำนวนแม่เต่า และภาพนี้ไม่ใช่รังที่สำรวจในไทย.',
   '/preview/exhibit/images/leatherback-hatchling.jpg', 'ลูกเต่ามะเฟืองอยู่บริเวณผิวน้ำใกล้ชายฝั่ง', 'coast', 5),
  ('elephant-road', 'awareness', 'ถนนผ่านป่า · เจอช้างไม่ลงไปถ่าย', 'ถนนผ่านป่า', 'ถนนของคน เป็นพื้นที่ของสัตว์ด้วยหรือไม่?',
   'เมื่อพบช้างป่าบนถนน ให้มองพื้นที่นั้นเป็นทางร่วม ไม่ใช่จุดถ่ายภาพระยะใกล้.',
   'เว้นระยะ ไม่ลงจากรถ ไม่ขับแซงหรือไล่ และทำตามเจ้าหน้าที่.',
   'ไม่แสดงพิกัดจุดพบช้าง และไม่อ้างว่าภาพนี้บอกตำแหน่งปัจจุบัน.',
   '/preview/exhibit/images/khaoyai-elephant-road.jpg', 'ช้างป่าอยู่บนถนนท่ามกลางแนวป่า', 'forest', 6);

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'Ash et al., Oryx ตาราง 1–2', 'https://doi.org/10.1017/S0030605319000589', NULL, NULL, 'ข้อมูลทับลาน; ภาพหอถ่ายที่เขาใหญ่ ไม่ใช่พิกัดกล้องทับลาน' FROM exhibits WHERE slug = 'camera-tower';
INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'ภาพหอหนองผักชี', 'https://commons.wikimedia.org/wiki/File:Nong_Phak_Chi_(II).jpg', 'Supanut Arunoprayote', 'CC BY 4.0', 'เขาใหญ่; ครอปเพื่อการจัดวาง' FROM exhibits WHERE slug = 'camera-tower';

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'รายงานพะยูน DMCR', 'https://km.dmcr.go.th/c_10/d_19843', NULL, NULL, 'ผลสำรวจปีงบประมาณ 2567' FROM exhibits WHERE slug = 'seagrass';
INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'ภาพพะยูน Marsa Alam', 'https://commons.wikimedia.org/wiki/File:Dugong_Marsa_Alam.jpg', 'Julius86', 'CC BY-SA 3.0', 'ทะเลแดง; ภาพประกอบชนิดสัตว์ ไม่ใช่ผลสำรวจไทย' FROM exhibits WHERE slug = 'seagrass';

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'รายงานโลมาอิรวดี DMCR', 'https://km.dmcr.go.th/c_218/s_462/d_19865', NULL, NULL, 'ทะเลสาบสงขลาตอนบน' FROM exhibits WHERE slug = 'songkhla-dolphin';
INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'ภาพโลมาอิรวดี', 'https://commons.wikimedia.org/wiki/File:DKoehl_Irrawaddi_Dolphin_jumping.jpg', 'DKoehl', 'CC BY 3.0', 'แม่น้ำโขง กัมพูชา; ไม่ใช่ภาพจากสงขลา' FROM exhibits WHERE slug = 'songkhla-dolphin';

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'คำแนะนำเรื่องอาหารและขยะ', 'https://www.nps.gov/articles/000/idkt_feedingwildlife.htm', NULL, NULL, 'คำแนะนำเชิงพฤติกรรม' FROM exhibits WHERE slug = 'rest-table';
INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'ภาพลานกิจกรรมสวนดุสิต', 'https://commons.wikimedia.org/wiki/File:Activities_Ground_at_Dusit_Zoo.jpg', 'Supanut Arunoprayote', 'CC BY 4.0', 'ภาพพื้นที่คน ไม่ใช่ภาพเหตุการณ์ให้อาหาร' FROM exhibits WHERE slug = 'rest-table';

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'คำแนะนำ DMCR', 'https://www.dmcr.go.th/detailAll/29929/nws/', NULL, NULL, 'แนวปฏิบัติเมื่อพบลูกเต่า' FROM exhibits WHERE slug = 'dark-beach';
INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'ภาพลูกเต่ามะเฟือง NOAA', 'https://commons.wikimedia.org/wiki/File:Leatherback_sea_turtle_hatchling_on_beach.jpg', 'NOAA', 'Public domain (US)', 'ภาพประกอบ ไม่ใช่รังไทย' FROM exhibits WHERE slug = 'dark-beach';

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'คู่มือเจ้าหน้าที่กรมอุทยานฯ', 'https://www.dnp.go.th/wildlife/technique_document/elephant%20manual/elephant_manual.pdf#page=42', NULL, NULL, 'แนวปฏิบัติเมื่อพบช้างป่า' FROM exhibits WHERE slug = 'elephant-road';
INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'ภาพช้างป่าเขาใหญ่', 'https://commons.wikimedia.org/wiki/File:Khaoyai_06.jpg', 'Khunkay', 'CC BY-SA 3.0', 'ภาพประกอบ ไม่ใช่ตำแหน่งพบช้างปัจจุบัน' FROM exhibits WHERE slug = 'elephant-road';
