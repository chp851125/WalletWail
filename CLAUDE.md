# WalletWail（錢包哭哭庫）

## 專案簡介
純前端靜態網站（GitHub Pages）。仿 Steam 的購物模擬遊戲：玩家在遊戲內日曆中逛商城、等特賣、買遊戲，用 SteamDB 風格的價格歷史判斷買不買，局終結算統計與成就。所有遊戲資料皆為虛構。

## 技術與限制
- Vite + React + TypeScript（strict）+ 純 CSS（深色青灰商城風，色彩用 CSS 變數）。
- 執行期套件只有 react、react-dom。不加路由套件、圖表套件、CSV 套件、狀態庫、UI 套件。
- 路由用 hash（#/store）。Vite base = '/WalletWail/'。
- 狀態用 useReducer + Context。
- 禁止 localStorage、sessionStorage、cookie、IndexedDB（除非使用者明確要求）。重整頁面 = 回到開局畫面。
- 價格圖與遊戲封面一律自繪 SVG。
- 遊戲邏輯的隨機性一律用種子 PRNG（mulberry32），不可用 Math.random。
- 沒有後端、沒有資料庫。

## Git 流程
- main = 線上版本，不可直接 commit。
- 每個步驟開新分支：feat/stepN-英文短名（修錯 fix/、雜務 chore/）。
- Claude Code 只做：開分支、commit、push 該分支。不合併、不開 PR、不 push main。
- commit 訊息用英文祈使句，如 "feat: add csv loader"。
- 每步完成後，回報最後要附上「PR 標題」與「PR 說明」，各放在一個 code block（繁體中文），供使用者到 GitHub 手動貼上；Claude Code 不開 PR。標題格式：`Step N：簡短描述`。說明格式：`## 摘要`（1–3 句）、`## 變更`（條列）、`## 驗證`（跑過的指令與結果）、`## 注意事項`（偏離指示之處與待辦）。

## 省 token 守則
- 一個 prompt 只做一個任務。先讀本檔進度，只讀必要的檔案，不要掃整個專案。
- 局部修改，不重寫整個檔案；檔案超過 300 行就拆檔。
- 不產生說明文件、不寫教學式註解；註解只在邏輯不直覺處，一行內。
- 不自行加功能或「順便優化」；超出範圍的想法列在回報的「待辦」。
- 完成後不貼整份程式碼，只回報：改了哪些檔、如何驗證、待辦。
- 每步完成：更新本檔進度清單打勾 → commit → push 分支。
- 使用者每階段結束會 /clear，下一階段只靠本檔接續。

## 資料規則
- 資料來源：public/data/games.tsv（Excel「Unicode 文字」匯出的 Tab 分隔檔，UTF-16 LE 或 UTF-8 皆可，20 欄）與 public/data/meta.json。執行時 fetch 讀取，不 import 進 bundle；改資料不需重新 build。
- 欄位順序（Tab 分隔；載入時自動偵測 Tab 或逗號）：id,name,tagline,description,tags,tier,basePrice,playHours,developer,releaseDate,ratingPercent,reviewCount,saleBehavior,motif,color1,color2,color3,style,entryType,prevId
- tags 以 | 分隔；不在 meta.tags 的 tag 載入時丟棄。releaseDate 接受 YYYY-MM-DD 或 YYYY/M/D，內部一律轉 ISO。
- tier A–E（A 最高）；saleBehavior：rare / normal / frequent / event_only；style：normal / janky（janky = 故意醜的封面）；entryType：original / sequel / spinoff，prevId 指向前作，系列由 prevId 往回追溯。
- 評價等級由 ratingPercent + reviewCount 依 meta.ratingLevels 推算，資料沒有 rating 欄位。
- 成人向（tags 含 adult）預設隱藏，設定中有開關，重整後回預設（關）。
- 所有可調數值放 meta.json，不寫死在程式裡。
- 預設用 mock 資料（即 games.tsv），不連資料庫。

## 遊戲規則
- **開局**：模式有無限金錢、自訂金額（500–1,000,000）、系統預設（NT$10,000，不補充）、限購 N 款（預設 10，1–50）。局長自訂天數（最少 10），快捷 10 / 20 / 30 / 60 或無上限（預設 30）。可輸入局種子（格式 WAIL-XXXX）重現同一局，否則隨機產生。起始日期由種子決定，保證局內至少遇到一次節日（局長 ≥60 天保證含一次大型節日）。
- **時間**：遊戲內日曆，按「下一天」推進。開局前有 365 天預歷史（同一份節日日曆），供價格圖與史低使用。
- **價格**：每款遊戲每局由種子抽一個折扣上限（meta.discountCap，神骨折 ≥80% 全體約 20%）。特賣折扣從 minDiscount 到上限之間偏淺抽樣（skewExponent）。平日特賣依 saleBehavior.weeklySaleChance；大節日（meta.events）依 eventParticipation 乘上活動 participation 決定是否參與；小型節日只有符合 themeTags 的遊戲參與。每日閃購 1–2 款（偏向高上限）。A、B 級預歷史內保證至少一次 ≥60%。新作發售 90 天內不打折。續作發售後 30 天，前作特賣機率提高。折扣 ≥80% 要有顯眼的神骨折徽章。
- **史低**：只算到「今天」為止（含預歷史）。
- **購買與退款**：購物車結帳。已擁有的遊戲可看詳情但不能再買，並顯示購買價與日期。購買後 3 天（遊戲內）可無條件全額退款，同款只能退一次；退款不計入統計、史低命中與帳號價值，但保留退款紀錄。規則要寫在規則說明頁。
- **願望單**：不通知；可依折扣、現價、離史低距離、加入日排序，並標示是否正處於史低。
- **遊戲庫**：每款顯示購買價 / 現價 / 史低 / 對比現價 / 對比史低 / 持有天數；現價較低標「晚買更划算」，較高標「早買賺到」。可排序、標籤篩選。
- **統計頁**：總花費、省下金額、史低命中率、未玩比例；帳號價值 = 最高價（庫內遊戲原價總和）、最低價（庫內遊戲史低總和）、實付、省下比例、離史低差距。
- **結算**：天數到時跳出視窗（結算 / 再玩 +10 / +30 / +90 天）；任何時候可從選單手動結算；無上限模式不跳視窗。結算頁列出買過的遊戲與成就，不給稱號。
- **RESET**：重置所有玩家狀態，回到模式選擇畫面，需二次確認。
- **商城頁面**：首頁（特賣輪播、每日推薦 5 款用 tagline 呈現、新品上架（發售 30 天內）、熱門）、骨折列表（折扣 ≥50%，常駐，節日置頂，≥80% 排最前）、搜尋、標籤篩選、排序（價格 / 折扣 / 評價）、詳情頁（大張 SVG 封面 + 資訊 + 價格歷史 + 同系列）。
- **封面 SVG**：依 motif 選構圖函式（19 種），種子 = 遊戲 id；tier 越高圖層越多；style 為 janky 時故意歪斜、撞色、字體亂擺。
- **成就**（每條路線銅 / 銀 / 金，只在該局累計）：收藏家、口碑派、CP 值獵人（原價 ÷ playHours）、史低獵人、骨折收藏家、3A 信徒、小品伯樂、盤子（原價買入、買完隔天特賣、一次買貴；自嘲口吻）、後悔藥（退款次數、第 3 天才退款、退款後以更低價買回）、願望單耐心、節日採購、派對咖（party / meme）、雷作愛好者、預算大師；另有紳士俱樂部（adult 遊戲收集）與系列收藏家（買齊一個系列）。

## 介面決定
- 配色：深色青灰，CSS 變數定義在 src/styles/theme.css（背景 #1b2430、面板 #26364a、深面板 #121a24、文字 #dbe4ee、次要文字 #8fa3b8、強調青綠 #4fb3a5、強調上的文字 #0b1e1b、危險 #e5484d、史低金 #e0a431）。
- 頂欄（全站）：左側 WalletWail 與副標「錢包哭哭庫」；中間導覽（商城、骨折、遊戲庫、願望單、統計、規則）；右側顯示第幾天與日期、錢包餘額（無限金錢顯示 ∞）、「下一天」按鈕、購物車（含數量）、設定。
- 首頁區塊順序：特賣輪播（左大圖）加右側今日閃購兩款、每日推薦 5 款、骨折列表、新品上架、熱門、全部遊戲。
- 全部遊戲頁（#/browse）：左側篩選欄（標籤、價格區間、評價、排序）加搜尋。
- 遊戲卡片：只顯示封面、名稱、評價等級、折扣與價格、史低徽章，不顯示標籤。
- 詳情頁：左側大封面，右側名稱、簡介、評價、標籤、價格區與按鈕；下方分頁「介紹 / 價格歷史 / 同系列」。
- 快捷鍵：→ 或 Space 前進一天；焦點在輸入框、下拉選單、按鈕、連結時不觸發。
- 封面不放遊戲名稱（純圖）；標題繪製程式保留但預設關閉，由 `src/cover/config.ts` 的 `COVER_SHOW_TITLE` 控制。
- 按「下一天」（按鈕與快捷鍵）後自動回到 #/store 並捲到頁面頂端；若該次操作只是進入「到期」狀態（日期沒有前進）則不導向。
- 專案內不使用 `window.confirm`、`alert`、`prompt`，一律使用 ConfirmDialog（`useConfirm()`，驗證：`npm run check:ui`）。
- 路由（hash）：#/store、#/browse、#/game/:id、#/bone、#/library、#/wishlist、#/cart、#/stats、#/rules、#/settings、#/settle。

## 進度清單（模型預設 Sonnet；真的卡關才用 Opus；每步開始前 /clear）
- [x] Step 1：專案骨架、TSV 與 meta 載入、資料檢查腳本
- [x] Step 2：價格引擎（種子、節日日曆、折扣上限、每日閃購、史低）
- [x] Step 3：遊戲狀態邏輯（錢包、模式、購買、退款、願望單、結算）
- [x] Step 4：應用骨架（狀態串接、hash 路由、頂欄、開局畫面、設定頁、到期橫幅、規則頁佔位）
- [x] Step 5：共用元件與商城邏輯、商城首頁、全部遊戲頁（搜尋、左側篩選欄、排序）、成人向過濾
- [x] Step 6：遊戲詳情頁（含同系列、已擁有顯示、購物車與願望單按鈕）
- [x] Step 7：SVG 封面（上）框架與前 10 種構圖
- [x] Step 7b：SVG 封面（下）後 9 種構圖
- [x] Step 8：購物車頁、結帳、遊戲庫、願望單頁、退款
- [x] Step 8b：介面調整（封面不放標題、下一天回首頁、遊戲風格對話框）
- [x] Step 8c：局長調整與封面差異化（上）：框架強化與前 10 種構圖重做
- [x] Step 8d：封面差異化（下）後 9 種構圖重做
- [x] Step 9：價格歷史圖與統計卡片
- [x] Step 10a：價格圖小修、統計頁、帳號價值
- [x] Step 10b：成就系統
- [x] Step 11a：骨折列表頁、到期視窗、頂欄選單
- [x] Step 11b：結算頁（含同種子重玩）、完整規則頁
- [ ] Step 12：收尾檢查

## 價格引擎說明
- 位置 src/engine/；日期一律是自 1970-01-01 起的天數整數（UTC）。驗證：`npm run check:engine`。
- rng.ts：`hashString`、`mulberry32`、`rand(...keys)`、`makeSeedCode`（唯一可用 Math.random）、`parseSeedCode`。
- calendar.ts：`toDay`、`fromDay`、`addDays`、`weekIndex`、`eventInstances(from, to, meta)`（回傳有重疊者，endDay 含當天）、`eventsOnDay`。
- run.ts：`createRunConfig(seed, days|null, meta)` → `{ seed, days, startDay }`。
- pricing.ts：`createPricer(games, meta, seed, startDay)` → `capOf`、`discountOn`、`drawDiscount`、`flashDealsOn`、`priceOn`、`series`、`lowestUntil`、`isHistoricalLow`、`discountLevel`、`onSale`。
- 起始日：從 2026 全年候選日抽；有局長時只留局內含節日者，≥ `guaranteeLargeEventIfDaysAtLeast` 天還須含 large 節日；無候選則用全部。
- 週特賣長 3–7 天、位置在該週內隨機；節日整檔折扣固定。
- 折扣皆為 5 的倍數；同日多來源取最大折扣（同值優先序：節日、閃購、週特賣、保證）。
- A/B 級 cap 至少 60；預歷史另有一檔 7 天保證特賣（可用區間為空則略過）。event_only 的 A/B 改為挑一個完整落在預歷史內、結束日 ≥ 發售日 + `noDiscountDays` 的節日，整檔強制參與（節日有 themeTags 時遊戲須至少含其一；沒有候選則略過）。
- 前作加成：僅 entryType = sequel；續作發售日起 `sequelBoost.days` 天內，前作週特賣機率乘倍率（上限 1）。
- 發售後 `noDiscountDays` 天內（含發售日起算）不打折；`lowestUntil` 未發售回傳 null，同價取最早日。
- 級距、週特賣與保證特賣天數、骨折門檻、閃購權重、起始日範圍等常數已搬進 meta.pricing。

## 遊戲狀態說明
- 位置 src/game/（對外由 index.ts 匯出）；純函式。驗證：`npm run check:game`。
- State：phase（setup / playing / ended）、run（seed, days, startDay, mode, limitCount?, startMoney, initialDays）、today、expired、settledDay?、wallet（null = 無限）、cart、wishlist、purchases（含已退款）、played、settings.showAdult、lastError。
- `gameReducer(state, action, env)`：setup 時 env 傳 `{ meta }`，之後傳 `getEnv(state, games, meta)`（以 seed + startDay 快取）。
- 動作：START_RUN、NEXT_DAY、EXTEND_RUN、SETTLE、ADD_TO_CART、REMOVE_FROM_CART、CLEAR_CART、CHECKOUT、REFUND、WISHLIST_ADD、WISHLIST_REMOVE、MARK_PLAYED、UNMARK_PLAYED、SET_SHOW_ADULT、RESET、CLEAR_ERROR（任何 phase，只清 lastError）。
- 錯誤碼：INVALID_PHASE、NO_ENV、INVALID_SEED、INVALID_DAYS、INVALID_MONEY、INVALID_LIMIT、RUN_EXPIRED、NOT_EXPIRED、INVALID_EXTEND、INVALID_ITEM、ALREADY_OWNED、ALREADY_IN_CART、NOT_IN_CART、EMPTY_CART、OVER_LIMIT、INSUFFICIENT_FUNDS、NOT_OWNED、REFUND_USED、REFUND_EXPIRED、ALREADY_IN_WISHLIST、NOT_IN_WISHLIST。
- 購物車不鎖價，結帳用當天價格，全有或全無。
- 退款：購買當天為第 0 天，第 0 到第 3 天可退，同款只能一次；退款後可再買。
- 退款不計入統計，只計 refundCount / refundAmount。
- 最後一天仍可購買（按下一天才進 expired，today 不變）。
- RESET 保留 settings；買下自動移出願望單。
- stats 的 savedPct 為 0–100，lowHitRate / unplayedRatio 為 0–1；daysLeft 不含今天；lowestBefore 含購買當天價格。

## 應用骨架說明
- src/App.tsx：載入資料與錯誤畫面；`Shell` 依 phase 與路由決定畫面。
- src/app/router.ts：`parseHash`、`useRoute()` → `{ name, params }`、`navigate(path)`；未知路徑回 store。
- src/app/GameContext.tsx：`GameProvider`、`useGame()` → `{ state, dispatch, env, games, gamesById, meta }`（setup 時 env 為 null）。
- src/components/：TopBar（含快捷鍵）、ErrorBar、ExpiredBanner、ResetButton。
- src/components/AdultToggle：開局畫面與設定頁共用。
- src/pages/：SetupScreen（含 ModePicker、LengthPicker）、SettingsPage、SettlePage、RulesPage。
- 預設局長在 meta.runLength.default。
- src/lib/format.ts：`formatMoney`、`formatMD`、`formatDate`、`formatDiscount`。
- src/styles/：theme.css（色彩變數）、app.css（版面與元件）。

## 商城說明
- 邏輯在 src/store/（純函式），ctx = { games, env, state }，今天 = state.today。驗證：`npm run check:store`。
- visibility.ts：`isAdult`、`isVisible`、`visibleGames`（已發售且通過成人向過濾）、`compareId`。
- home.ts：`heroSlides`、`flashToday`、`dailyPicks`、`bonePicks`、`newReleases`、`popular`、`activeEvents`。
- filters.ts：`BrowseFilters`、`defaultFilters`、`SortKey`、`StoreItem`、`queryGames`；series.ts：`seriesRoot`（回傳 id）、`seriesMembers`。
- heroSlides：折扣大→小、tier、id；不足 3 款時用熱門補到 3 款。
- dailyPicks：排除已擁有，評價 ≥85 / ≥70 / 其餘權重 3 / 2 / 1；同天固定，但當天買下推薦中的遊戲會重抽。
- bonePicks：折扣大→小、現價低→高；newReleases 看 meta.newRelease.showcaseDays。
- 排序同值以 id 為次序；rating 依好評百分比，評價不足排最後；minRating 啟用時排除評價不足。
- 史低只在卡片顯示時計算；lowOnly 篩選才對候選全部計算。
- src/app/UiContext.tsx：記憶體內的瀏覽篩選條件（回開局畫面時清掉）；useStoreCtx.ts：開局後取得 ctx。
- 元件：Cover（SVG 封面，見封面說明）、RatingBadge、PriceTag、GameCard、GameGrid、Carousel（6 秒，滑鼠移入或焦點在內暫停）、Section。
- 頁面：StorePage、BrowsePage（每頁 24 款）＋ FilterPanel；成人向關閉時隱藏成人向標籤。樣式在 src/styles/store.css 與 browse.css。

## 詳情頁說明
- src/store/detail.ts：`lowStatus`（限已發售）、`ownershipInfo`（未擁有回傳 null）、`relationLabel`。
- lowStatus：low = isHistoricalLow；near = 特賣中且現價 ≤ 史低 × meta.pricing.nearLowRatio；其餘 none。
- none 的徽章：史低折扣為 0（從未特賣）顯示「尚無特賣紀錄」，否則「非史低」。
- 退款資訊：daysLeft = windowDays − 持有天數；同時符合時「同款只能退款一次」優先於「已超過退款期限」。
- 詳情頁依序判斷：找不到 id → 成人向隱藏 → 尚未發售 → 完整內容。成人向關閉時同系列與前作連結也不顯示成人向作品。
- src/pages/：GameDetailPage、GameInfo、PurchaseArea；src/components/：PricePanel、OwnershipPanel、SeriesTab；樣式 src/styles/detail.css。
- router.ts 的 `canGoBack()` 以 history.state.depth 判斷站內是否有上一頁，沒有則回 #/store。

## 封面說明
- src/cover/：types、util、tiers、title、janky、render、spec（`toCoverSpec`）、motifs/（一檔一構圖、fallback、index 的 `MOTIFS`）。驗證：`npm run check:cover`。
- 畫布固定 `0 0 320 180`；`renderCoverSvg(spec, { showTitle })` 回傳完整 svg 字串，以 `id:showTitle` 快取（`clearCoverCache`）。禁用圖片、外部字型、filter。
- DrawCtx：`rnd`（各遊戲自己的種子）、`fine`（自己 id，雜點與擾動）、`r(min,max)`、`ri(min,max)`（含兩端）、`chance(p)`、`choice(arr)`（皆用 `rnd`）、`p`、`p2`（`{a,b,c}`，由 `hueShift` 自 palette 衍生：a = accent +35°、b = accent −35°、c = mid +60° 並提亮）、`detail`、`variant`、`jank`、`uid`（漸層 id 前綴）、`w`、`h`、`sig(name, value)`（記錄離散選擇）。
- detail 等級：tier E=0（純色底、無裝飾）、D=1、C=2、B=3、A=4（金屬框、角飾、光暈、星點）；構圖元素隨 detail 遞增。
- variant：全部 19 種構圖皆為新框架 = floor(rand(seriesSeed, 'variant', salt) × 8)（0–7，同系列共用場景）；salt 預設 `VARIANT_SALT`，個別構圖可在 `render.ts` 的 `SALT_OVERRIDE` 另挑（目前只有 sword = 53）；資料改了、check:cover 的 variant 種類數失敗就換 salt。
- 新構圖的 `rnd` 以遊戲自己的 id 播種，因此同系列場景相同、佈局不同；`renderCover(spec, opts)` 回傳 `{ svg, sig, variant }`，`renderCoverSvg` 只回字串。
- render 最上層另加色罩：以自己的 id 決定是否加（約 70%）、顏色取 p2.a / p2.b / p.mid、透明度 0.06–0.18。
- 新構圖寫法：一檔一構圖，8 個場景函式放進陣列，以 `scenes[c.variant]` 派發；共用工具在 `src/cover/kit.ts`（`common` 記錄 scene / body / clouds / far 的 sig、`celestial`、`clouds`、`farRidges`、`skyBg`…）；每種至少記錄 6 個 sig，其中 ≥3 個值多於 2 種；detail 0 只畫 2–3 個形狀，元素數量用 detail 限幅（大小上限靠它控制）。
- 標題風格依 tags 優先序：gothic、wild、elegant、serif、mono、impact、block、round、其餘 sans；位於下方約三分之一，超過 10 全形字寬分兩行。
- showTitle：Cover 的 size 為 hero 時預設 true，card / thumb 為 false；輪播 hero 傳 false。
- 大小上限：E 3、D 5、C 9、B 13、A 20 KB（check:cover 以 24 款 × 全 tier 的合成資料加長名稱標題壓測）。
- 系列徽章是 Cover 疊的 HTML：sequel 顯示系列序號羅馬數字，spinoff 顯示「外傳」。
- 19 種 motif 皆為新框架（8 場景，`V2_MOTIFS` = 全部）。前 10：castle、spaceship、forest、city、ocean、robot、dragon、car、farm、skull。
- 後 9 種場景（variant 0–7）：cards＝扇形手牌 / 牌堆與籌碼 / 單張大牌飛出 / 撲克桌俯視 / 牌塔 / 散落飛牌 / 同花順一排 / 牌背特寫；sword＝石中劍 / 雙劍交叉加盾 / 單劍加旗幟 / 劍陣 / 劍與皇冠 / 巨劍斜劈 / 折劍紀念碑 / 劍刃倒影；planet＝氣態巨行星加環 / 岩石行星坑洞 / 雙行星 / 衛星軌道 / 地表看行星升起 / 殖民地圓頂 / 彗星 / 裂開的行星；mountain＝日出群峰 / 夜空雪山 / 暴雪 / 孤山倒影 / 火山 / 營地帳篷 / 雲海 / 峽谷；cat＝貓臉 / 新月貓 / 屋頂望月 / 窗台 / 小貓群 / 毛線球 / 貓眼特寫 / 魚骨；food＝拉麵 / 漢堡 / 蛋糕 / 壽司 / 披薩 / 火鍋 / 冰淇淋 / 便當；party＝氣球束 / 派對帽 / 迪斯可球 / 彩帶紙屑 / 蛋糕蠟燭 / 煙火 / 舞台聚光燈 / 禮物堆；ghost＝單隻 / 幽靈群 / 鬼屋窗框 / 墓園月夜 / 提燈 / 南瓜 / 海上船長 / 圖書館；heart＝單心 / 雙心 / 心形氣球束 / 心形鎖與鑰匙 / 心電圖 / 愛心雨 / 花環 / 破碎與修補。
- 共用工具另有 `src/cover/props.ts`（`heartP`、`starP`、`sparkleP`、`glowDisc`、`crownP`）；cards、sword 的零件拆在 `motifs/cardParts.ts`、`swordParts.ts`。planet 的條紋以 clipPath 限制，id 帶遊戲前綴。
- fallback 只給未知 motif 用，畫不含文字的抽象形狀。
- 隱藏路由 `#/covers`（任何階段可開、不在導覽）：樣本模式、全部遊戲模式、同構圖對照模式（選一種 motif，不分頁列出資料中全部用到它的遊戲，附 id、variant、tier；皆遵守成人向開關）。
- check:cover 對全部 19 種構圖檢查：variant 種類數、sig 欄位數、兩兩 sig 不完全相同且 ≥90% 配對有 ≥3 欄不同、去色與漸層 id 後字串互不相同；系列前後作 variant 相同但字串不同。

## 清單頁說明
- src/store/lists.ts（驗證：`npm run check:lists`）：`cartSummary`、`libraryRows`、`refundedRows`、`wishlistRows`。
- cartSummary：lines 的 lowStatus 為 `lowStatus()` 完整回傳；slotsLeft 扣掉擁有與購物車，可為負；issues 判斷同 CHECKOUT。
- 購物車不套用成人向過濾（結帳內容必須看得到）。
- libraryRows 的 ownedCount、unplayedCount、spent 含被隱藏的成人向、不受篩選影響；標籤篩選需全部符合。
- 遊戲庫排序：購買價高到低、評價好到差、名稱 zh-Hant、vsCurrent 與 vsLowest 大到小（買貴最多在前），同值依 id。
- vsCurrent / vsLowest ＝ 購買價 − 比較價；正值紅色（買貴）、負值青綠。
- wishlistRows 只回傳可見列；頁面以願望單總數相減得出隱藏數。
- Notice：`useUi().showNotice(text, kind)`，4 秒消失，NoticeToast 固定右下角；失敗仍走 ErrorBar。
- src/app/useShopActions.tsx：購物車、願望單、結帳、退款（含 confirm）的共用操作；先以純 reducer 試算，成功才提示。
- 元件：GameCell（縮圖加名稱）、StatusBadge（史低狀態）；樣式 src/styles/lists.css。
- 遊戲庫與願望單的篩選排序為頁面內狀態，離開頁面即重置。


## 價格歷史說明
- 邏輯 src/store/history.ts、chartMath.ts（純函式，參數同商城 `ctx`）；元件 src/components/priceHistory/（PriceHistoryTab、PriceChart、PriceStatsCards）；樣式 src/styles/history.css。驗證：`npm run check:history`。
- `historyOf(ctx, id, 'all' | 90 | 30)`：起點 = max(發售日, startDay − preHistoryDays)，90/30 再取 max(起點, today − N + 1)，終點 today；未發售日不含。
- `salePeriods`：折扣 > 0 的連續日合成一檔（檔內取最大折扣的來源）；`priceStats` 一律用全部歷史，與圖表範圍無關。
- lastSale：今天之前最近一檔已結束的特賣（正在特賣時取更早一檔）；「剩 N 天」不可算（不偷看未來），特賣中的卡片副標改顯示折扣。
- `sourceLabel`：weekly 平日特賣、event 節日中文名、flash 每日閃購、guarantee 特賣、none 原價。
- chartMath：`makeScale`（y 軸 0 到原價 ×1.05）、`nearestIndex`、`stepPath`（階梯線，價格變動才轉折）、`xTicks`（>90 天為每月 1 日，最多 8 個；其餘依天數取 1/2/5/10/15/20/30 天間隔）。
- 圖表依容器寬度繪製（`useElementWidth`，量不到用 640、最小 320），viewBox 寬×240；圖內標籤用 ChartLabel（半透明底，畫在線條上層）；顏色走 history.css 的 class 搭配 theme.css 變數（新增 `--marker-purchase`）。svg 加 `data-no-shortcut`，TopBar 快捷鍵守衛會略過它，所以 ←、→ 只移動參考線、不會前進一天。
- 已退款的購買不標在圖上；史低線只在曾經特賣時顯示；歷史少於 2 天顯示「資料還不夠多，過幾天再來看」。

## 統計頁說明
- src/store/statsPage.ts（驗證：`npm run check:stats`）：`overview`、`accountValueBar`、`spendingSeries`、`distributions`；一律計入全部擁有遊戲，不受成人向開關影響。
- overview 展開 `stats()` 再加平均折扣、平均花費、每小時成本、最貴 / 最便宜（同價依 id）、refund、unplayedCount。
- accountValueBar 的 paidPos 夾在 0–1，max = min 時 0.5。
- spendingSeries 的 bought 含之後退款的購買，cumulative 為淨花費。
- byRating 只在有「評價不足」的擁有遊戲時多一列；byTag 取前 6，同數量依 meta.tags 順序。
- 畫面：src/pages/StatsPage、src/components/stats/（AccountValueCard、OverviewCards、SpendingChart、BarList）；樣式 src/styles/stats.css。
- 沒有擁有任何遊戲（含全部退款）時只顯示說明、商城連結與成就區。
- 圖表共用 chartMath 的 `makeScale`、`dayNumberTicks`、`textWidth`。

## 成就說明
- src/store/achievements.ts（驗證：`npm run check:achievements`）：`tierOf`（0 未達–3 金）、`evaluateAchievements(ctx)`、`diffUnlocked(prev, next)`；一律即時計算、不儲存，不受成人向開關影響。
- meta.achievements：`tierLabels`、`rules`（計算常數）、`routes`（id、zh、desc、metric、direction、thresholds、unit?、tierNames?、minOwned?、settlementOnly?）。改常數時 desc 內的文字要一起改。
- 買入類只計未退款的購買；refundCount、rebuyCheaper（退款後同款下一筆購買價較低）才看退款紀錄。
- peakOwned 取 startDay–today 每日擁有數最大值（退款當天起不計）；maxIn7Days 為任意連續 7 天視窗。
- dropAfterBuy：購買後第 1–3 天（不超過 today）任一天價格 ≤ 購買價 × 0.7。
- costPerHour 擁有數 < minOwned 時不可評估；balancePct 只在 ended 且非無限金錢，起始金額 = wallet + 未退款花費。
- seriesComplete：系列中發售日 ≤ today 的成員 ≥2 款且全部擁有。
- progress：gte 為 值 ÷ 下一階、lte 為 下一階 ÷ 值；金階為 1。desc 的 {n} 換成下一階（金階後用金階門檻）。
- 畫面：統計頁最下方 components/achievements/；「進行中」= 可評估且未達金階。
- app/useAchievements.ts（useMemo 快取）、useAchievementToasts.ts（掛在 App 的 Shell）；超過 2 項合併提示，會蓋掉同一動作的結帳或退款提示。

## 骨折頁與到期視窗說明
- src/store/bone.ts（驗證：`npm run check:bone`）：`boneSections(ctx, opts)` → `{ mega, bone, total }`（分界用 meta.pricing.levels，同值依 id）、`expirySummary(ctx)`（unlockedCount＝各路線階數總和）。
- 畫面：src/pages/BonePage（#/bone，每區先顯示 24 款）；篩選條件是 UiContext 的 `boneOptions`，回開局畫面時清掉；樣式 src/styles/bone.css（含頂欄選單）。
- 首頁「新品上架 → 查看全部」會把瀏覽篩選重設為預設值加 sort = newest。
- 對話框外殼 components/ModalShell（焦點、Esc、Tab 循環）；ConfirmDialog 與 ExpiredDialog 共用。
- ExpiredBanner 在 expired 由 false 變 true 時自動開 ExpiredDialog，「選擇」可重開；Esc 與「先逛逛」只關閉，點遮罩不關閉。
- 結算與重置的對話框文字在 app/confirmTexts.ts，操作在 app/useRunActions.ts（設定頁、RESET 鈕、頂欄「更多」選單 TopBarMenu 共用）。

## 結算頁與規則頁說明
- src/store/settle.ts（驗證：`npm run check:settle`）：`modeLabel`、`settleView`、`replayConfig`（可直接 dispatch 的 START_RUN）、`shareText`；一律計入全部購買，不套用成人向過濾。
- run.startMoney：開局金額（無限金錢為 null）；run.initialDays：開局選的局長，EXTEND_RUN 不改；同種子重玩用它，才會得到相同起始日。
- 重玩＝先 `useUi().resetUi()`，再依序 dispatch RESET 與 START_RUN。
- ended 時除 #/rules（與 #/covers）外一律顯示 SettlePage；進入 ended 時導向 #/settle；playing 時 #/settle 以 `redirect()` 回 store。
- 畫面：src/pages/SettlePage、RulesPage；src/components/settle/、rules/；樣式 src/styles/settle.css。開局與結算的頂欄是 `SimpleTopBar`。
- 規則頁數字一律來自 src/lib/rulesFacts.ts 的 `rulesFacts(meta)`；目錄用 scrollIntoView，不用 hash 錨點。
- useEffect 內呼叫 `window.scrollTo` 要用大括號（新版瀏覽器回傳 Promise，直接回傳會讓 React 當掉）。

## 已知資料問題
（由 npm run validate 的結果記錄於此）
- Step 1 結果：300 筆，0 ERROR，22 WARN（未知 tag 彙總、部分 description 過短、部分 tagline 無中文、3 筆欄位前後空白、300 筆日期非 ISO）。
- 未知 tag（載入時丟棄）主要是與 motif 同名者：ocean、robot、food、cat、spaceship 等。

## 未來擴充（目前不做）
- 組合包 Bundle：會讓購買價、單款退款、史低判定變複雜。
- 跨局最佳紀錄：需要 localStorage，須使用者同意。
