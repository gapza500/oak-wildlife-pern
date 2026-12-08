UPDATE exhibits
SET
  title = 'ชายป่าเขาใหญ่ · อาหารจากคน',
  short_label = 'ชายป่าเขาใหญ่',
  question = 'อาหารจากคนเปลี่ยนพฤติกรรมของลิงอย่างไร?',
  story = 'งานภาคสนามติดตามลิงกังเหนือฝูงเดียวรอบศูนย์บริการเขาใหญ่ในปี 2552–2553 พบอาหารจากคน 69% ของบันทึกการกิน 123 ครั้งในเดือนมกราคม และ 2% จาก 142 ครั้งในเดือนมิถุนายน; เมื่อรวม 1,818 บันทึกตลอดการศึกษา คิดเป็น 30%. รวมทั้งอาหารที่คนยื่นให้และเศษเหลือ.',
  action_text = 'ไม่ยื่นอาหาร เก็บอาหารและเศษขยะกลับ และเว้นระยะจากสัตว์ป่า.',
  evidence_note = 'เป็นผลจากฝูงเดียวและช่วงเวลาที่ศึกษา ไม่ใช่สถิติอุทยานเขาใหญ่ปัจจุบัน และภาพลิงเป็นภาพประกอบชนิดสัตว์ ไม่ใช่ฝูงหรือเหตุการณ์ที่ศึกษา.',
  image_path = '/preview/exhibit/images/macaca-leonina-khao-yai.jpg',
  image_alt = 'ลิงกังเหนือในอุทยานแห่งชาติเขาใหญ่',
  map_region = 'forest'
WHERE slug = 'rest-table';

-- The exhibit image changes from the Dusit rest area to the Khao Yai macaque.
-- Remove the superseded photo credit so the panel cannot select the wrong source.
DELETE FROM exhibit_sources
WHERE exhibit_id = (SELECT id FROM exhibits WHERE slug = 'rest-table')
  AND url = 'https://commons.wikimedia.org/wiki/File:Activities_Ground_at_Dusit_Zoo.jpg';

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note)
SELECT id, 'Albert et al., International Journal of Primatology (2013)', 'https://doi.org/10.1007/s10764-013-9690-z', NULL, NULL, 'ฝูงเดียวรอบศูนย์บริการเขาใหญ่ ปี 2552–2553; ไม่ใช่สถิติปัจจุบัน'
FROM exhibits WHERE slug = 'rest-table';

INSERT INTO exhibit_sources (exhibit_id, label, url, photographer, license, location_note, alterations)
SELECT id, 'ภาพลิงกังเหนือในเขาใหญ่', 'https://commons.wikimedia.org/wiki/File:Macaca_leonina_-_Khao_Yai.jpg', 'JJ Harrison', 'CC BY-SA 3.0', 'ภาพชนิดสัตว์ ไม่ใช่ฝูงที่ศึกษา', 'ย่อขนาดเพื่อใช้ในแผงนิทรรศการ'
FROM exhibits WHERE slug = 'rest-table';
