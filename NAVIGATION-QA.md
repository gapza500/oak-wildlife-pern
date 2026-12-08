# Avenzoo navigation preview

This branch is an isolated UI candidate based on
`f4fe8bc8b922e8e2d71fde3fde851427213f63fa`. It does not change Render or
`main`.

## Run

Use Node 22+ and a disposable PostgreSQL database with the existing six-exhibit
schema.

```powershell
npm ci
$env:DATABASE_URL='postgresql://.../oak_wildlife_navigation_preview'
npm run db:init
npm run build
npm run test:navigation
npm start
```

Open `http://127.0.0.1:4192/preview/exhibit/home`.

## Focused browser scenario

1. At 1440×900, open **หน้าแรก → แผนที่ 6 จุด → A1**. Close the story and
   confirm focus returns to A1.
2. Use the shared header to open **กล้อง AR**, reload the direct URL, then use
   **กลับแผนที่**. The map and its six-stop directory must remain available.
3. Open **เพิ่มเติม → กิจกรรมเรียนรู้**, save one activity, then navigate to
   **เพิ่มเติม → ภาพรวมของฉัน**. “หัวข้อที่บันทึกไว้” must show 1.
4. Use browser Back and Forward across Home, Map, AR and More. The current-page
   indication and the visible back context must agree with the URL.
5. Repeat keyboard-only at 390px and 320px: Tab through the four primary links,
   open **เพิ่มเติม**, activate a secondary route, and verify the route title
   receives focus. No header control may cover map stations or the story panel.

The Activities/More scenario intentionally uses one key:
`oak-visitor-activity-interest-v1`.
