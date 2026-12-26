# Campus Deal

大學生專屬生活優惠平台 — 少一點花費，多一點生活。 / Spend Less, Live More.

## 技術棧

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase（PostgreSQL、Auth、Storage、RLS）
- 部署目標：Vercel
- 正式站：https://campus-deal-one.vercel.app/

## 快速開始

```bash
npm install
cp .env.example .env.local
npm run dev
```

環境變數（見 `.env.example`）：

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`（publishable key）
- `GOOGLE_MAPS_API_KEY`（後台地址自動完成／Geocoding）
- `LINE_CHANNEL_ACCESS_TOKEN` / `LINE_CHANNEL_SECRET`（Messaging 推播）
- `LINE_LOGIN_CHANNEL_ID` / `LINE_LOGIN_CHANNEL_SECRET`（學生綁定 LINE）
- `NEXT_PUBLIC_APP_URL`、`CRON_SECRET`、`SUPABASE_SERVICE_ROLE_KEY`（到期提醒 cron）

外部整合：

- Google Places：`/admin/campus-explore` 地址自動完成並寫入 lat/lng
- LINE：`/student/profile` 綁定；投稿／回報審核結果推播；`POST /api/cron/coupon-reminders` 到期提醒

## 已完成範圍

### 第一階段（前台視覺）

- 品牌設計系統（色票、Noto Sans/Serif TC、標準字與手繪主視覺）
- 首頁 Hero、分類、人氣／最新／即將到期、生活圈、商家、使用流程、合作邀請、Footer
- 優惠探索／詳情、商家列表／詳情、校園生活圈、關於我們
- RWD 響應式與範例資料展示

### 第二階段（角色入口）

- 登入／學生註冊／商家合作申請（Supabase Auth）
- 學生會員中心、商家後台、平台管理後台路由與介面骨架
- 依角色顯示導覽入口

### 第三階段（資料與安全流程）

- Supabase 既有 Schema：profiles、universities、student_verifications、merchants、categories、offers、offer_universities、coupons、redemptions、favorites、announcements、reports、audit_logs
- RLS 已啟用；領券／核銷透過 `claim_coupon`、`redeem_coupon` SECURITY DEFINER 函式處理
- 本機保留 `supabase/migrations/` 作為 schema 參考

## 品牌資產

請使用 `public/brand/logo.png`（透明標準字）與 `public/brand/hero-bg.png`（手繪主視覺），勿以文字取代 Logo。

## 注意

- 管理員帳號不可公開註冊，需於 Supabase 後台設定 `profiles.role = admin`
- 學生須通過身分驗證後才能呼叫 `claim_coupon`
- 商家須審核通過後才能建立並送審優惠
- 管理儀表板：`/admin` 可用開始日／結束日篩選 KPI 與圖表，並匯出 CSV
- 外部 API live demo：校園頁 Open-Meteo 天氣（可手動重新整理）、後台校園優惠 Google Places／地圖
- 合作優惠流程：學生領券 → 商家 `/merchant/redeem` 核銷
