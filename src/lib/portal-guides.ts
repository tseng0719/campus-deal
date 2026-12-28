export type GuideRole = "student" | "merchant" | "school";
export type Text = readonly [zh: string, en: string];

export type Mock =
  | { kind: "form"; title: Text; fields: [Text, Text][]; button: Text; secondary?: Text }
  | { kind: "offer"; image: string; tag: Text; title: Text; price: Text; button: Text }
  | { kind: "coupon"; title: Text; code: string; note: Text }
  | { kind: "review"; title: Text; detail: Text; image?: string; approve: Text; reject: Text }
  | { kind: "chart"; title: Text; filters: Text[] }
  | { kind: "list"; title: Text; rows: [Text, Text, Tone][] }
  | { kind: "choices"; title: Text; options: [Text, Text][] };

export type Tone = "ok" | "wait" | "bad" | "idle";

export type GuideStep = {
  id: string;
  title: Text;
  summary: Text;
  art: string;
  actions: Text[];
  tip?: Text;
  href: string;
  cta: Text;
  mock: Mock;
};

export type PortalGuide = {
  role: GuideRole;
  home: string;
  href: string;
  title: Text;
  intro: Text;
  hero: string;
  flow: Text[];
  steps: GuideStep[];
  statuses: { title: Text; rows: [Text, Text, Tone][] };
  faq: [Text, Text][];
};

const STICKER = "/campus/fju/stickers";
const ASSET = "/campus-deal-assets";

export const portalGuides: Record<GuideRole, PortalGuide> = {
  student: {
    role: "student",
    home: "/student",
    href: "/student/guide",
    title: ["學生使用說明", "Student guide"],
    intro: [
      "從完成學生驗證、找到優惠、領券到店使用，再到分享你發現的好康，照著下面的步驟就能上手。",
      "Verify your student status, find deals, redeem coupons in store, and share what you discover.",
    ],
    hero: `${STICKER}/girl-binoculars.png`,
    flow: [
      ["學生驗證", "Verify"],
      ["找優惠", "Browse"],
      ["領取優惠券", "Claim"],
      ["到店出示核銷碼", "Redeem"],
    ],
    steps: [
      {
        id: "verify",
        title: ["完成學生驗證", "Verify your student status"],
        summary: ["驗證通過後，才能領取合作商家的優惠券。", "Verification unlocks partner merchant coupons."],
        art: `${STICKER}/id-card.png`,
        actions: [
          ["打開「學生驗證」，選擇你的學校並填寫學號。", "Open Student verification, choose your school and enter your student ID."],
          ["上傳清楚的學生證或在學證明照片。", "Upload a clear photo of your student ID or proof of enrollment."],
          ["按「提交審核」，等待學校管理員確認。", "Submit for review and wait for your school admin."],
        ],
        tip: ["證明文件不會公開，只有你和負責審核的管理員看得到。", "Only you and the reviewing admins can see this document."],
        href: "/student/verification",
        cta: ["前往學生驗證", "Go to verification"],
        mock: {
          kind: "form",
          title: ["學生驗證", "Student verification"],
          fields: [
            [["學校", "School"], ["輔仁大學", "Fu Jen University"]],
            [["學號", "Student ID"], ["412345678", "412345678"]],
            [["學生證或在學證明", "ID or proof"], ["student-id.jpg", "student-id.jpg"]],
          ],
          button: ["提交審核", "Submit for review"],
        },
      },
      {
        id: "browse",
        title: ["找到適合的優惠", "Find a deal"],
        summary: ["全台優惠在「探索優惠」，各校福利在「校園優惠」。", "Nationwide deals are under Explore Deals; school benefits are under Campus Deals."],
        art: `${ASSET}/icons/food.png`,
        actions: [
          ["點上方導覽列的「探索優惠」，用分類、學校或關鍵字篩選。", "Open Explore Deals and filter by category, school or keyword."],
          ["點「校園優惠」，從地圖或列表選擇學校，查看校內福利。", "Open Campus Deals and pick a school on the map or list."],
          ["進入優惠頁，確認適用對象、使用方式與期限。", "Open a deal to check eligibility, how to use it and its dates."],
        ],
        tip: ["官方整理優惠會帶你到官方網站；商家優惠則可以在平台上領券。", "Curated deals link to the official site; merchant deals give you a coupon here."],
        href: "/offers",
        cta: ["去探索優惠", "Explore deals"],
        mock: {
          kind: "offer",
          image: `${ASSET}/cards/coffee.png`,
          tag: ["一般商家優惠", "Merchant deal"],
          title: ["拿鐵學生優惠", "Student latte deal"],
          price: ["學生 9 折", "10% off"],
          button: ["領取優惠券", "Claim coupon"],
        },
      },
      {
        id: "claim",
        title: ["領券並到店使用", "Claim and redeem a coupon"],
        summary: ["領取後會拿到一組核銷碼，結帳時給店員看。", "Claiming gives you a code to show the cashier."],
        art: `${STICKER}/coupon.png`,
        actions: [
          ["在商家優惠頁按「領取優惠券」。", "Click Claim coupon on a merchant deal."],
          ["到「我的優惠券」查看已領取的券和核銷碼。", "Find your coupons and codes in Coupons."],
          ["結帳時出示核銷碼，店員確認後就會變成「已使用」。", "Show the code at checkout. It becomes Used once the shop confirms."],
        ],
        tip: ["每張券只能使用一次，記得在期限內使用。", "Each coupon works once and must be used before it expires."],
        href: "/student/coupons",
        cta: ["查看我的優惠券", "View my coupons"],
        mock: {
          kind: "coupon",
          title: ["拿鐵學生優惠", "Student latte deal"],
          code: "A8C2F19D3E",
          note: ["到合作店家出示核銷碼即可使用", "Show this code at the partner shop"],
        },
      },
      {
        id: "save",
        title: ["收藏與回報問題", "Save deals and report issues"],
        summary: ["喜歡的先存起來，發現資訊有誤就告訴管理員。", "Keep deals for later and flag outdated information."],
        art: `${STICKER}/books.png`,
        actions: [
          ["在優惠頁下方按「收藏這則優惠」，之後到「我的收藏」找回。", "Save a deal at the bottom of its page and find it later in Favorites."],
          ["資訊過期或錯誤時，按「回報這則優惠」，選原因並送出。", "If details are wrong, report the deal and choose a reason."],
          ["處理進度可以在「我的回報」查看。", "Track progress in My reports."],
        ],
        href: "/student/favorites",
        cta: ["查看我的收藏", "View favorites"],
        mock: {
          kind: "list",
          title: ["我的收藏", "Favorites"],
          rows: [
            [["拿鐵學生優惠", "Student latte deal"], ["已收藏", "Saved"], "ok"],
            [["圖書館自習座位", "Library study seats"], ["已收藏", "Saved"], "ok"],
            [["官方連結失效", "Broken official link"], ["已回報", "Reported"], "wait"],
          ],
        },
      },
      {
        id: "share",
        title: ["分享你發現的福利", "Share a benefit"],
        summary: ["把你知道的優惠或校園資源投稿給大家。", "Submit a deal or campus resource for other students."],
        art: `${STICKER}/boba.png`,
        actions: [
          ["打開「分享福利」，選擇全台優惠，或投稿自己學校的校園資源。", "Open Share a benefit and choose a nationwide offer, or a campus resource for your own school."],
          ["填寫內容並上傳封面照片，再附上官方網址或證明圖片。", "Fill in the details, add a cover photo, and include an official link or proof image."],
          ["按「送出審核」。本校校園投稿只會送到你就讀學校的管理員，全台投稿由最高管理員審核。", "Submit for review. Campus posts go only to your school admin; nationwide posts go to the super admin."],
        ],
        tip: ["還沒寫完可以先「儲存草稿」。審核通過後才會公開。", "Save a draft anytime. It goes public only after approval."],
        href: "/student/share",
        cta: ["開始分享福利", "Share a benefit"],
        mock: {
          kind: "form",
          title: ["分享福利", "Share a benefit"],
          fields: [
            [["資訊類型", "Type"], ["全台優惠", "Nationwide student offer"]],
            [["資訊名稱", "Name"], ["手搖飲學生價", "Student bubble tea price"]],
            [["封面照片", "Cover photo"], ["boba.jpg", "boba.jpg"]],
          ],
          button: ["送出審核", "Submit for review"],
          secondary: ["儲存草稿", "Save draft"],
        },
      },
    ],
    statuses: {
      title: ["投稿狀態怎麼看", "Submission statuses"],
      rows: [
        [["草稿", "Draft"], ["還沒送出，只有你看得到。", "Not submitted. Only you can see it."], "idle"],
        [["待審核", "Pending"], ["管理員正在確認，期間仍可修改。", "Awaiting review. You can still edit it."], "wait"],
        [["待補充資料", "Revision required"], ["依管理員說明補上資料後重新送出。", "Update it as requested and resubmit."], "bad"],
        [["審核通過", "Approved"], ["已公開，要修改可提出更新。", "Public. Request an update to change it."], "ok"],
        [["審核未通過", "Rejected"], ["查看原因，修改後可以再送審。", "Read the reason, edit and resubmit."], "bad"],
      ],
    },
    faq: [
      [
        ["為什麼不能領優惠券？", "Why can't I claim a coupon?"],
        ["請先確認學生驗證已通過。若優惠限定特定學校或已經領完，也無法領取。", "Make sure you are verified. Some deals are limited to certain schools or may be fully claimed."],
      ],
      [
        ["驗證被退回怎麼辦？", "What if my verification is rejected?"],
        ["到「學生驗證」查看退回原因，換一張清楚的證明後按「重新提交」。", "Read the reason on Student verification, upload a clearer document and resubmit."],
      ],
      [
        ["紅色數字是什麼？", "What are the red numbers?"],
        ["代表有新的通知。點進該頁面就能看到內容，按「知道了」即可清除。", "They mark new notifications. Open the page and click Got it to clear them."],
      ],
    ],
  },
  merchant: {
    role: "merchant",
    home: "/merchant",
    href: "/merchant/guide",
    title: ["商家使用說明", "Merchant guide"],
    intro: [
      "整理好店家資料、建立優惠、在店內核銷優惠券，最後用報表看成效。",
      "Set up your shop, publish deals, redeem coupons in store and track results.",
    ],
    hero: `${ASSET}/decor/coupon.png`,
    flow: [
      ["完善店家資料", "Set up shop"],
      ["建立優惠", "Create deal"],
      ["通過審核上架", "Get approved"],
      ["核銷與看成效", "Redeem & track"],
    ],
    steps: [
      {
        id: "profile",
        title: ["完善商家資料", "Complete your shop profile"],
        summary: ["學生會在商家頁面看到這些資訊。", "Students see this on your shop page."],
        art: `${ASSET}/icons/shopping.png`,
        actions: [
          ["打開「商家資料」，上傳店面或招牌商品照片。", "Open Shop profile and upload a photo of your shop or signature item."],
          ["填寫商家名稱、地址和簡介。地址會顯示成地圖。", "Enter the shop name, address and description. The address appears on a map."],
          ["按「儲存」。若合作申請被退回，可在同頁修改後重新送出。", "Save. If your application was rejected, update and resubmit it on the same page."],
        ],
        tip: ["商家合作資格通過審核後，才能建立優惠。", "You can create deals once your shop is approved."],
        href: "/merchant/profile",
        cta: ["前往商家資料", "Open shop profile"],
        mock: {
          kind: "form",
          title: ["商家資料管理", "Shop profile"],
          fields: [
            [["商家照片", "Shop photo"], ["shop.jpg", "shop.jpg"]],
            [["商家名稱", "Shop name"], ["巷口咖啡", "Corner Cafe"]],
            [["地址", "Address"], ["新北市新莊區中正路", "Zhongzheng Rd, Xinzhuang"]],
          ],
          button: ["儲存", "Save"],
        },
      },
      {
        id: "create",
        title: ["選擇優惠類型並建立", "Choose a deal type and create it"],
        summary: ["兩種優惠的審核方式不同。", "The two deal types are reviewed differently."],
        art: `${STICKER}/coupon.png`,
        actions: [
          ["打開「新增優惠」，選擇「一般商家優惠」或「校級特約優惠」。", "Open New offer and choose Merchant deal or Campus partnership."],
          ["填寫標題、照片、折扣、活動期限、發放數量和使用條件。", "Add a title, photo, discount, dates, quantity and terms."],
          ["按「提交審核」。還沒準備好可以先「存成草稿」。", "Submit for review, or save a draft."],
        ],
        tip: ["一般商家優惠由平台審核；校級特約優惠由各合作學校分別確認。", "Merchant deals are reviewed by the platform; campus partnerships by each partner school."],
        href: "/merchant/offers/new",
        cta: ["新增優惠", "Create a deal"],
        mock: {
          kind: "choices",
          title: ["優惠類型", "Deal type"],
          options: [
            [["一般商家優惠", "Merchant deal"], ["店家自主提供，平台審核一次", "Your own deal, reviewed once by the platform"]],
            [["校級特約優惠", "Campus partnership"], ["與學校單位合作，由該校確認", "Formal school partnership, confirmed by that school"]],
          ],
        },
      },
      {
        id: "manage",
        title: ["追蹤審核與修改優惠", "Track reviews and edit deals"],
        summary: ["所有優惠的狀態都集中在「優惠活動」。", "Every deal's status is listed in My offers."],
        art: `${ASSET}/icons/study.png`,
        actions: [
          ["打開「優惠活動」，查看每則優惠的狀態與領取數。", "Open My offers to see each deal's status and claims."],
          ["按「編輯」修改內容或更換照片；被退回時依意見修改後重新送審。", "Click Edit to change details or the photo. Fix rejected deals and resubmit."],
          ["活動提前結束時按「下架」。", "Click Archive to end a deal early."],
        ],
        tip: ["修改已上架的優惠會先下架，重新審核通過後才會再次公開。", "Editing a live deal takes it offline until it is approved again."],
        href: "/merchant/offers",
        cta: ["查看優惠活動", "View my offers"],
        mock: {
          kind: "list",
          title: ["優惠活動列表", "My offers"],
          rows: [
            [["拿鐵學生 9 折", "Latte 10% off"], ["已上架", "Live"], "ok"],
            [["早餐套餐優惠", "Breakfast combo"], ["審核中", "In review"], "wait"],
            [["期末加購優惠", "Finals add-on"], ["未通過", "Rejected"], "bad"],
          ],
        },
      },
      {
        id: "redeem",
        title: ["在店內核銷優惠券", "Redeem coupons in store"],
        summary: ["學生出示核銷碼後，由店員輸入確認。", "Staff enter the code the student shows."],
        art: `${STICKER}/melonpan.png`,
        actions: [
          ["打開「優惠核銷」，輸入學生出示的核銷碼。", "Open Redeem and enter the student's code."],
          ["按「查詢優惠券」，確認優惠內容和期限。", "Look up the coupon and check the deal and expiry."],
          ["按「確認核銷」，再給學生對應的折扣。", "Confirm redemption, then apply the discount."],
        ],
        tip: ["已核銷或過期的券無法再次使用。", "Used or expired coupons cannot be redeemed again."],
        href: "/merchant/redeem",
        cta: ["前往優惠核銷", "Go to redemption"],
        mock: {
          kind: "form",
          title: ["優惠核銷", "Redeem"],
          fields: [
            [["核銷碼", "Code"], ["A8C2F19D3E", "A8C2F19D3E"]],
            [["查詢結果", "Result"], ["拿鐵學生 9 折", "Latte 10% off"]],
          ],
          button: ["確認核銷", "Confirm redemption"],
        },
      },
      {
        id: "analytics",
        title: ["查看成效報表", "Review your results"],
        summary: ["了解哪些優惠最受學生歡迎。", "See which deals students like most."],
        art: `${ASSET}/icons/lifestyle.png`,
        actions: [
          ["打開「成效分析」，選擇期間、優惠類型或單一活動。", "Open Analytics and filter by period, deal type or a single deal."],
          ["比較領取數、核銷數和核銷率。", "Compare claims, redemptions and redemption rate."],
          ["需要存檔時按「匯出 CSV」。逐筆紀錄在「領取與核銷紀錄」。", "Export CSV to save it. Individual records are in Claims & redemptions."],
        ],
        href: "/merchant/analytics",
        cta: ["查看成效分析", "Open analytics"],
        mock: {
          kind: "chart",
          title: ["成效分析", "Analytics"],
          filters: [["最近 30 天", "Last 30 days"], ["全部優惠", "All deals"]],
        },
      },
    ],
    statuses: {
      title: ["優惠狀態怎麼看", "Deal statuses"],
      rows: [
        [["草稿", "Draft"], ["尚未送審，學生看不到。", "Not submitted and hidden from students."], "idle"],
        [["審核中", "In review"], ["等待平台或學校確認。", "Waiting for platform or school review."], "wait"],
        [["已上架", "Live"], ["學生可以瀏覽並領取。", "Students can view and claim it."], "ok"],
        [["未通過", "Rejected"], ["查看退回原因，修改後重新送審。", "Read the reason, edit and resubmit."], "bad"],
        [["已下架", "Archived"], ["已停止公開，可編輯後再次送審。", "No longer public. Edit to submit again."], "idle"],
      ],
    },
    faq: [
      [
        ["為什麼不能新增優惠？", "Why can't I create a deal?"],
        ["商家合作資格還在審核中。可以到「商家資料」查看目前狀態。", "Your shop is not approved yet. Check the status in Shop profile."],
      ],
      [
        ["指定適用學校就是學校合作嗎？", "Does limiting a deal to schools make it a partnership?"],
        ["不是。指定學校只限制領取對象。正式合作請選「校級特約優惠」。", "No. It only limits who can claim. Choose Campus partnership for a formal partnership."],
      ],
      [
        ["核銷碼查不到怎麼辦？", "What if a code isn't found?"],
        ["確認代碼沒有打錯，並確認這張券屬於你的店家。", "Check for typos and make sure the coupon belongs to your shop."],
      ],
    ],
  },
  school: {
    role: "school",
    home: "/admin",
    href: "/admin/guide",
    title: ["學校管理員使用說明", "School admin guide"],
    intro: [
      "你負責本校的學生驗證、校級投稿、校級特約優惠和校園福利。這裡只會顯示你所屬學校的資料。",
      "You manage your school's student verifications, campus submissions, campus partnerships and campus benefits.",
    ],
    hero: `${ASSET}/decor/campus.png`,
    flow: [
      ["查看待處理", "Check queue"],
      ["審核學生", "Verify students"],
      ["審核校級投稿", "Review campus posts"],
      ["確認特約優惠", "Confirm partnerships"],
      ["維護校園福利", "Maintain benefits"],
    ],
    steps: [
      {
        id: "overview",
        title: ["先看總覽報表", "Start with the overview"],
        summary: ["一眼掌握待辦事項和本校數據。", "See pending work and your school's numbers at a glance."],
        art: `${ASSET}/icons/lifestyle.png`,
        actions: [
          ["在「待處理事項」點選要處理的項目。", "Pick an item from the pending tasks."],
          ["用「報表資料」、「期間」和「狀態」切換想看的數據。", "Switch data with the report, period and status filters."],
          ["需要留存時按「匯出 CSV」。", "Export CSV when you need a copy."],
        ],
        tip: ["導覽列上的紅色數字就是待處理件數。", "Red numbers in the navigation show pending items."],
        href: "/admin",
        cta: ["前往總覽報表", "Open overview"],
        mock: {
          kind: "chart",
          title: ["管理儀表板", "Dashboard"],
          filters: [["學生驗證", "Verifications"], ["最近 30 天", "Last 30 days"]],
        },
      },
      {
        id: "verify",
        title: ["審核學生驗證", "Review student verifications"],
        summary: ["確認申請人是本校在學學生。", "Confirm applicants are enrolled at your school."],
        art: `${ASSET}/icons/study.png`,
        actions: [
          ["打開「學生驗證」，待審核的申請會排在最前面。", "Open Student verification. Pending requests are listed first."],
          ["核對學號與學生證或在學證明照片。", "Match the student ID with the uploaded document."],
          ["資料正確按「通過」；有問題就填寫退回原因後按「退回」。", "Approve if correct, or enter a reason and reject."],
        ],
        tip: ["退回原因會通知學生，請寫清楚需要補什麼。", "Students receive your reason, so say what to fix."],
        href: "/admin/verifications",
        cta: ["前往學生驗證", "Review verifications"],
        mock: {
          kind: "review",
          title: ["王小明 · 輔仁大學", "Alex Wang · Fu Jen"],
          detail: ["學號 412345678", "Student ID 412345678"],
          image: `${STICKER}/id-card.png`,
          approve: ["通過", "Approve"],
          reject: ["退回", "Reject"],
        },
      },
      {
        id: "campus-submissions",
        title: ["審核校級學生投稿", "Review campus submissions"],
        summary: ["學生投稿的本校校園資源，由你確認後才會公開。", "Campus resources submitted by students go public after you approve them."],
        art: `${STICKER}/books.png`,
        actions: [
          ["打開「學生投稿」，待審核的本校校園投稿會排在列表裡。", "Open Submissions. Pending campus posts for your school are listed here."],
          ["核對內容、官方來源和封面照片。", "Check the details, official source and cover photo."],
          ["資料正確按「審核通過」；需要補件就填寫原因後按「退回補充」或「拒絕投稿」。", "Approve if correct, or enter a reason and request a revision or reject."],
        ],
        tip: ["全台優惠投稿由最高管理員審核，不會出現在學校後台。", "Nationwide submissions are reviewed by the super admin and do not appear in the school console."],
        href: "/admin/submissions",
        cta: ["前往學生投稿", "Review submissions"],
        mock: {
          kind: "review",
          title: ["圖書館夜間自習區 · 輔仁大學", "Library night study · Fu Jen"],
          detail: ["校園資源投稿", "Campus resource submission"],
          image: `${STICKER}/books.png`,
          approve: ["審核通過", "Approve"],
          reject: ["退回補充", "Request revision"],
        },
      },
      {
        id: "partnership",
        title: ["確認校級特約優惠", "Confirm campus partnerships"],
        summary: ["商家提出與本校合作的優惠，由你確認是否屬實。", "Confirm that a merchant's partnership with your school is genuine."],
        art: `${STICKER}/coupon.png`,
        actions: [
          ["打開「校級特約優惠」，查看商家、合作單位和優惠內容。", "Open Campus partnerships and check the merchant, partner unit and details."],
          ["向合作單位確認無誤後按「確認合作」。", "After checking with the partner unit, confirm the partnership."],
          ["內容不符就填寫原因並「退回」；合作結束可按「撤銷合作」。", "Reject with a reason if it doesn't match, or revoke an ended partnership."],
        ],
        tip: ["只有通過確認的學校，其學生才能領取這則優惠。", "Only students at confirmed schools can claim the deal."],
        href: "/admin/partnerships",
        cta: ["前往校級特約優惠", "Review partnerships"],
        mock: {
          kind: "review",
          title: ["學生會特約 · 早餐 8 折", "Student union · Breakfast 20% off"],
          detail: ["合作單位：學生會", "Partner unit: Student union"],
          image: `${STICKER}/melonpan.png`,
          approve: ["確認合作", "Confirm"],
          reject: ["退回", "Reject"],
        },
      },
      {
        id: "benefits",
        title: ["新增與編輯校園福利", "Add and edit campus benefits"],
        summary: ["維護學生在「校園優惠」看到的本校資訊。", "Maintain your school's listings in Campus Deals."],
        art: `${STICKER}/books.png`,
        actions: [
          ["打開「校園福利」，從左側選擇要修改的項目，或按「＋ 新增」。", "Open Campus benefits and pick an item, or click + New."],
          ["依序填寫基本資料、封面照片、優惠內容、地點和官方來源。", "Fill in basics, a cover photo, details, location and the official source."],
          ["把發布狀態改成「已發布」後儲存。", "Set the status to Published and save."],
        ],
        tip: ["發布前必須填寫折扣標示、官方來源網址和查證日期。", "Publishing requires a discount label, official source URL and verification date."],
        href: "/admin/campus-explore",
        cta: ["前往校園福利", "Manage benefits"],
        mock: {
          kind: "form",
          title: ["新增學生優惠", "New campus benefit"],
          fields: [
            [["優惠標題", "Title"], ["圖書館自習座位預約", "Library study seat booking"]],
            [["折扣／學生價標示", "Discount label"], ["免費", "Free"]],
            [["發布狀態", "Status"], ["已發布", "Published"]],
          ],
          button: ["儲存校園優惠", "Save benefit"],
        },
      },
      {
        id: "activity",
        title: ["查閱操作紀錄", "Check your activity"],
        summary: ["回頭確認自己做過哪些審核和修改。", "Look back at the reviews and edits you made."],
        art: `${STICKER}/boba.png`,
        actions: [
          ["打開「我的操作紀錄」。", "Open My activity."],
          ["選擇開始日和結束日，按「套用區間」。", "Choose start and end dates and apply the range."],
          ["需要時按「匯出 CSV」下載。", "Export CSV if needed."],
        ],
        href: "/admin/audit-logs",
        cta: ["查看操作紀錄", "View activity"],
        mock: {
          kind: "list",
          title: ["我的操作紀錄", "My activity"],
          rows: [
            [["通過學生驗證", "Approved verification"], ["今天", "Today"], "ok"],
            [["確認校級特約", "Confirmed partnership"], ["昨天", "Yesterday"], "ok"],
            [["更新校園福利", "Updated benefit"], ["上週", "Last week"], "idle"],
          ],
        },
      },
    ],
    statuses: {
      title: ["審核狀態怎麼看", "Review statuses"],
      rows: [
        [["待審核／待確認", "Pending"], ["需要你處理的申請。", "Waiting for your decision."], "wait"],
        [["已驗證／已確認", "Approved"], ["已通過，學生可以使用相關功能。", "Approved and available to students."], "ok"],
        [["未通過", "Rejected"], ["已退回，對方修改後可以重新申請。", "Sent back. The applicant can fix and resubmit."], "bad"],
        [["草稿", "Draft"], ["校園福利尚未公開。", "Campus benefit not yet public."], "idle"],
      ],
    },
    faq: [
      [
        ["為什麼看不到其他學校的資料？", "Why can't I see other schools?"],
        ["學校管理員只能管理自己所屬的學校。", "School admins can only manage their own school."],
      ],
      [
        ["一般商家優惠和學生投稿由誰審核？", "Who reviews merchant deals and student submissions?"],
        ["一般商家優惠與全台投稿由最高管理員審核。校級投稿由該校管理員審核。", "The super admin reviews merchant deals and nationwide submissions. Campus submissions are reviewed by that school's admin."],
      ],
      [
        ["校園福利存了但學生看不到？", "Why can't students see a saved benefit?"],
        ["請確認發布狀態是「已發布」，而不是「草稿（不公開）」。", "Make sure the status is Published rather than Draft."],
      ],
    ],
  },
};
