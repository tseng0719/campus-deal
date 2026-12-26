# Campus Deal 校園地圖素材包

12 張 PNG（包含 1 張版面參考）及 CSS 動畫範例。

- overview/taiwan-illustration.png：台灣本島手繪總覽，純裝飾用途；不可當作精確地理底圖。
- pins/pin-default.png：預設墨綠地標。
- pins/pin-selected.png：選取珊瑚橘地標。
- pins/pin-inactive.png：未開放灰綠地標。
- decor/：台北101、橋、捷運、山、花樹、河流裝飾 PNG。示意造型，不是地理圖層。
- campus/generic-campus.png：通用校園插畫，並非特定學校實景。
- reference/map-ui-reference.png：介面設計稿，不可當作網頁互動地圖。
- animations.css：元件狀態、地標進場、懸停、選取、面板與裝飾動態 CSS 範例，需要整合到原專案。

## 給 Cursor 的實作要求
將素材放進 public/campus-map-assets/，保留子資料夾。
以實際行政區 GeoJSON 或現有地圖服務作為地理底圖，先提供雙北。
用學校資料庫的校區 ID、經緯度、名稱、城市與詳細頁連結動態產生地標。
台灣手繪總覽點北部區域或「探索雙北」後，切換至雙北互動地圖；使用地圖元件的鏡頭動畫，不要只把 PNG 放大。
裝飾圖層不應影響標記的位置、不應攔截滑鼠事件、不依裝飾圖形推算座標。
地標按鈕支援滑鼠、觸控、鍵盤，設定 aria-label、aria-pressed；點擊只選取學校，面板的按鈕才導向校園優惠頁。
地標太密集時群聚，縮放後展開；標籤碰撞時隱藏次要標籤，保留學校清單可搜尋。
選取狀態換 pin-selected.png，未開放顯示 inactive；底部錨點需對準地理座標。
學校面板依資料庫顯示名稱及優惠，不使用假資料。通用校舍僅為裝飾。
動態：逐一淡入地標（約 40ms 間隔，最多整體延遲 250ms）、懸停位移 4px、選取輕彈、面板淡入；裝飾只做微量轉動或浮動。禁止大量地標一直跳動。
CSS 動畫套用於地標內層，避免覆蓋地圖定位 transform；尊重 prefers-reduced-motion。
手機：提供雙北互動地圖與可展開的底部選校面板，避免文字過小。
保留目前網站功能，不修改資料庫結構除非確有必要。
