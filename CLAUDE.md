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
- 路由（hash）：#/store、#/browse、#/game/:id、#/bone、#/library、#/wishlist、#/cart、#/stats、#/rules、#/settings、#/settle；未知路徑顯示「找不到這個頁面」。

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
- [x] Step 12：收尾（分頁載入、錯誤處理、無障礙、文件、CI）

## 模組地圖
商城邏輯函式的 ctx = { games, env, state }，今天 = state.today。日期一律是自 1970-01-01 起的天數整數（UTC）。

### src/ 根、app/
- main.tsx：樣式匯入、ErrorBoundary 包住 App。App.tsx：載入資料（可重試），ready 後掛 Provider 與 Shell。
- app/Shell.tsx：依 phase 與路由決定畫面、Suspense、頁名；covers / rules / notfound 任何階段可開；playing 時 #/settle 以 redirect 回 store；ended 其餘一律 SettlePage 並導向 #/settle。
- app/lazyPages.ts：SetupScreen、StorePage 以外的頁面皆 React.lazy。app/RouteEffects.tsx：設 document.title、換頁後捲頂並聚焦 main（首次載入與有對話框時不聚焦），須放在 Suspense 內。app/mainFocus.ts：`focusMain`。
- app/router.ts：`parseHash`、`useRoute()` → `{ name, params }`、`navigate`、`redirect`、`canGoBack`（history.state.depth，false 時返回 #/store）；空 hash 為 store，未知路徑為 notfound。
- app/GameContext.tsx：`GameProvider`、`useGame()` → `{ state, dispatch, env, games, gamesById, meta }`（setup 時 env 為 null）。useStoreCtx.ts：開局後取得 ctx。
- app/UiContext.tsx：`useUi()`：記憶體內的瀏覽篩選與 boneOptions（回開局畫面時清掉）、`showNotice(text, kind)`（4 秒）、`resetUi`。
- app/useShopActions.tsx：購物車、願望單、結帳、退款（含 confirm）；先以純 reducer 試算，成功才提示。
- app/useRunActions.ts、confirmTexts.ts：結算與重置（設定頁、RESET 鈕、頂欄「更多」選單共用）。
- app/DialogContext.tsx：`DialogProvider`、`useConfirm`。useAchievements.ts（useMemo 快取）、useAchievementToasts.ts（掛在 Shell；超過 2 項合併提示，會蓋掉同一動作的結帳或退款提示）。
- app/useElementWidth.ts、useReducedMotion.ts（`useReducedMotion`、`prefersReducedMotion`）。

### data/、engine/、lib/
- data/：loadData（`loadMeta`、`loadGames`）、table（`decodeBytes`、`parseTable`）、normalize（`splitTags`、`toIsoDate`、`toGame`）、rating（`getRatingLevel`、`ratingRank`）、types。
- engine/rng.ts：`hashString`、`mulberry32`、`rand(...keys)`、`makeSeedCode`（唯一可用 Math.random）、`parseSeedCode`。
- engine/calendar.ts：`toDay`、`fromDay`、`addDays`、`weekIndex`、`eventInstances(from, to, meta)`（回傳有重疊者，endDay 含當天）、`eventsOnDay`。
- engine/run.ts：`createRunConfig(seed, days|null, meta)` → `{ seed, days, startDay }`。
- engine/pricing.ts：`createPricer(games, meta, seed, startDay)` → `capOf`、`discountOn`、`drawDiscount`、`flashDealsOn`、`priceOn`、`series`、`lowestUntil`、`isHistoricalLow`、`discountLevel`、`onSale`。
- lib/：format（`formatMoney`、`formatMoneyShort`、`formatMD`、`formatDate`、`formatDiscount`、`toRoman`、`VERDICT_TEXT`）、rulesFacts（`rulesFacts(meta)`）、clipboard（`copyText`）。

### game/（純函式，由 index.ts 匯出）
- reducer.ts：`createInitialState`、`gameReducer(state, action, env)`；shop.ts：購物動作；env.ts：`getEnv(state, games, meta)`（以 seed + startDay 快取）；types.ts、errors.ts。
- selectors.ts：`ownedPurchases`、`ownedIds`、`isOwned`、`dayIndex`、`daysLeft`、`slotsLeft`、`cartLines`、`cartTotal`、`comparisonOf`、`stats`、`settlement`。

### store/（商城邏輯，純函式）
- visibility：`isAdult`、`isVisible`、`visibleGames`、`compareId`。
- home：`heroSlides`、`flashToday`、`dailyPicks`、`bonePicks`、`newReleases`、`popular`、`activeEvents`。
- filters：`defaultFilters`、`matchesQuery`、`queryGames`。series：`seriesRoot`、`seriesMembers`。detail：`lowStatus`、`ownershipInfo`、`relationLabel`。
- lists：`cartSummary`、`libraryRows`、`refundedRows`、`wishlistRows`。
- history：`historyOf`、`salePeriods`、`sourceLabel`、`priceStats`、`eventBands`、`purchaseMarks`。chartMath：`makeScale`、`niceTicks`、`nearestIndex`、`stepPath`、`xTicks`、`dayNumberTicks`、`textWidth`、`markAnchor`、`eventNamesOn`。
- statsPage：`overview`、`accountValueBar`、`spendingSeries`、`distributions`。achievements：`tierOf`、`evaluateAchievements`、`diffUnlocked`。
- bone：`defaultBoneOptions`、`boneSections`、`expirySummary`。settle：`modeLabel`、`settleView`、`replayConfig`、`shareText`。

### pages/、components/、styles/
- pages/：一頁一檔；SetupScreen（ModePicker、LengthPicker）、StorePage、BrowsePage（每頁 24 款，FilterPanel）、GameDetailPage（GameInfo、PurchaseArea）、BonePage（每區先顯示 24 款）、LibraryPage（LibraryFilters、LibraryTable）、WishlistPage、CartPage、StatsPage、SettlePage、RulesPage、SettingsPage、CoversPage（CoverSamples、CoverGallery、CoverCompare）、LoadScreen、NotFoundPage。
- components/：TopBar（含快捷鍵；`SimpleTopBar` 供開局與結算）、TopBarMenu、SkipLink、ErrorBoundary、ErrorBar、ExpiredBanner、ExpiredDialog、ModalShell（焦點、Esc、Tab 循環）、ConfirmDialog、NoticeToast、ResetButton、AdultToggle（開局與設定共用）。
- components/：Cover（外框與系列徽章，繪圖由 lazy 的 CoverArt 載入）、Carousel（6 秒；滑鼠移入、焦點在內、減少動態時暫停）、GameCard、GameGrid、GameCell、Section、RatingBadge、PriceTag、PricePanel、OwnershipPanel、SeriesTab、StatusBadge。
- components/ 子目錄：priceHistory/、stats/、achievements/、rules/、settle/。
- styles/：theme.css（色彩變數）、app.css（版面、焦點框、跳到內容、減少動態），其餘依頁面分檔。

### cover/
- types、util、tiers、title、janky、render（`renderCover`、`renderCoverSvg`）、spec（`toCoverSpec`）、config（`COVER_SHOW_TITLE`）、kit、props（`heartP`、`starP`、`sparkleP`、`glowDisc`、`crownP`）。
- motifs/：一檔一構圖（零件另拆 cardParts、swordParts、castleParts）、fallback、index（`MOTIFS`、`V2_MOTIFS`）。

## 指令清單
- `npm run dev` / `build` / `preview`。
- `npm run check:all`：validate 加全部 check:*（scripts/check-all.ts 依 package.json 自動收集）。
- 單項：`validate`、`check:engine`、`check:game`、`check:store`、`check:cover`、`check:lists`、`check:ui`、`check:history`、`check:stats`、`check:achievements`、`check:bone`、`check:settle`、`check:contrast`。
- CI：.github/workflows/ci.yml（PR → main）；deploy.yml（push main 部署）。

## 實作規則

### 價格引擎
- 起始日：從 2026 全年候選日抽；有局長時只留局內含節日者，≥ `guaranteeLargeEventIfDaysAtLeast` 天還須含 large 節日；無候選則用全部。
- 週特賣長 3–7 天、位置在該週內隨機；節日整檔折扣固定。折扣皆為 5 的倍數；同日多來源取最大折扣（同值優先序：節日、閃購、週特賣、保證）。
- A/B 級 cap 至少 60；預歷史另有一檔 7 天保證特賣（可用區間為空則略過）。event_only 的 A/B 改為挑一個完整落在預歷史內、結束日 ≥ 發售日 + `noDiscountDays` 的節日，整檔強制參與（節日有 themeTags 時遊戲須至少含其一；沒有候選則略過）。
- 前作加成僅 entryType = sequel；續作發售日起 `sequelBoost.days` 天內，前作週特賣機率乘倍率（上限 1）。
- 發售後 `noDiscountDays` 天內（含發售日起算）不打折；`lowestUntil` 未發售回傳 null，同價取最早日。
- 級距、特賣天數、骨折門檻、閃購權重、起始日範圍等常數在 meta.pricing。

### 遊戲狀態
- State：phase（setup / playing / ended）、run（seed, days, startDay, mode, limitCount?, startMoney, initialDays）、today、expired、settledDay?、wallet（null = 無限）、cart、wishlist、purchases（含已退款）、played、settings.showAdult、lastError。setup 時 env 傳 `{ meta }`。
- 動作：START_RUN、NEXT_DAY、EXTEND_RUN、SETTLE、ADD_TO_CART、REMOVE_FROM_CART、CLEAR_CART、CHECKOUT、REFUND、WISHLIST_ADD、WISHLIST_REMOVE、MARK_PLAYED、UNMARK_PLAYED、SET_SHOW_ADULT、RESET、CLEAR_ERROR（任何 phase）。錯誤碼見 game/types.ts。
- 購物車不鎖價，結帳用當天價格，全有或全無。購買當天為第 0 天，第 0–3 天可退，同款一次；退款後可再買；退款只計 refundCount / refundAmount。
- 最後一天仍可購買（按下一天才進 expired，today 不變）。RESET 保留 settings；買下自動移出願望單。
- stats 的 savedPct 為 0–100，lowHitRate / unplayedRatio 為 0–1；daysLeft 不含今天；lowestBefore 含購買當天價格。
- run.startMoney 為開局金額（無限為 null）；run.initialDays 為開局局長，EXTEND_RUN 不改，同種子重玩用它。
- 重玩＝先 `resetUi()`，再依序 dispatch RESET 與 START_RUN。

### 商城與清單
- heroSlides：折扣大→小、tier、id；不足 3 款用熱門補。dailyPicks：排除已擁有，評價 ≥85 / ≥70 / 其餘權重 3 / 2 / 1；同天固定，但當天買下推薦中的遊戲會重抽。
- bonePicks：折扣大→小、現價低→高；newReleases 看 meta.newRelease.showcaseDays。
- 排序同值以 id 為次序；rating 依好評百分比，評價不足排最後；minRating 啟用時排除評價不足。
- 史低只在卡片顯示時計算；lowOnly 篩選才對候選全部計算。成人向關閉時隱藏成人向標籤、同系列與前作連結。
- 首頁「新品上架 → 查看全部」把瀏覽篩選重設為預設值加 sort = newest。
- 詳情頁依序判斷：找不到 id → 成人向隱藏 → 尚未發售 → 完整內容。
- lowStatus（限已發售）：low = isHistoricalLow；near = 特賣中且現價 ≤ 史低 × meta.pricing.nearLowRatio；其餘 none（史低折扣 0 顯示「尚無特賣紀錄」，否則「非史低」）。
- 退款資訊：daysLeft = windowDays − 持有天數；「同款只能退款一次」優先於「已超過退款期限」。
- 購物車不套用成人向過濾；cartSummary 的 lines 帶完整 lowStatus，slotsLeft 扣掉擁有與購物車（可為負），issues 判斷同 CHECKOUT。
- libraryRows 的 ownedCount、unplayedCount、spent 含被隱藏的成人向、不受篩選影響；標籤篩選需全部符合。wishlistRows 只回可見列，頁面以總數相減得隱藏數。
- 遊戲庫排序：購買價高到低、評價好到差、名稱 zh-Hant、vsCurrent 與 vsLowest 大到小，同值依 id。vsCurrent / vsLowest ＝ 購買價 − 比較價；正值紅色、負值青綠。
- 遊戲庫與願望單的篩選排序為頁面內狀態，離開即重置。成功提示走 NoticeToast（右下角），失敗走 ErrorBar。

### 價格歷史與統計
- `historyOf(ctx, id, 'all' | 90 | 30)`：起點 = max(發售日, startDay − preHistoryDays)，90/30 再取 max(起點, today − N + 1)；未發售日不含。
- salePeriods：折扣 > 0 的連續日合成一檔（取最大折扣的來源）；priceStats 一律用全部歷史。lastSale 為今天之前最近一檔已結束的特賣；不偷看未來，特賣中卡片副標改顯示折扣。
- sourceLabel：weekly 平日特賣、event 節日中文名、flash 每日閃購、guarantee 特賣、none 原價。
- 圖表：y 軸 0 到原價 ×1.05，階梯線；xTicks >90 天為每月 1 日（最多 8 個），其餘依天數取 1/2/5/10/15/20/30 天間隔。寬度依容器（預設 640、最小 320）、viewBox 寬×240；標籤用 ChartLabel；svg 加 `data-no-shortcut`。已退款不標記；史低線只在曾特賣時顯示；歷史少於 2 天顯示「資料還不夠多，過幾天再來看」。
- 統計一律計入全部擁有遊戲，不受成人向開關影響。overview 展開 `stats()` 加平均折扣、平均花費、每小時成本、最貴 / 最便宜（同價依 id）、refund、unplayedCount。accountValueBar 的 paidPos 夾在 0–1（max = min 時 0.5）。spendingSeries 的 bought 含之後退款者，cumulative 為淨花費。byRating 只在有「評價不足」時多一列；byTag 取前 6（同數依 meta.tags 順序）。沒有擁有任何遊戲時只顯示說明、商城連結與成就區。

### 成就
- 顯示在統計頁最下方。即時計算、不儲存，不受成人向開關影響。meta.achievements：tierLabels、rules、routes（id、zh、desc、metric、direction、thresholds、unit?、tierNames?、minOwned?、settlementOnly?）；改常數時 desc 內文字要一起改。
- 買入類只計未退款購買；refundCount、rebuyCheaper（退款後同款下一筆購買價較低）才看退款紀錄。peakOwned 取 startDay–today 每日擁有數最大值（退款當天起不計）；maxIn7Days 為任意連續 7 天。
- dropAfterBuy：購買後第 1–3 天（不超過 today）任一天價格 ≤ 購買價 × 0.7。costPerHour 擁有數 < minOwned 不評估；balancePct 只在 ended 且非無限金錢，起始金額 = wallet + 未退款花費。seriesComplete：系列已發售成員 ≥2 且全部擁有。
- progress：gte 為值 ÷ 下一階、lte 為下一階 ÷ 值，金階 1；desc 的 {n} 換成下一階（金階後用金階門檻）。「進行中」= 可評估且未達金階。

### 骨折、到期、結算、規則
- boneSections → `{ mega, bone, total }`（分界 meta.pricing.levels）；expirySummary 的 unlockedCount＝各路線階數總和。
- ExpiredBanner 在 expired 由 false 變 true 時開 ExpiredDialog，「選擇」可重開；Esc 與「先逛逛」只關閉，點遮罩不關。
- 結算一律計入全部購買，不套成人向過濾。
- 規則頁數字一律來自 rulesFacts；目錄用 scrollIntoView，不用 hash 錨點。
- useEffect 內呼叫 `window.scrollTo` 要用大括號（回傳 Promise 會讓 React 當掉）。

### 無障礙與打包
- 有相鄰文字名稱的 Cover（card / thumb）設 aria-hidden；hero 保留 SVG 的 role="img" 與名稱。
- 焦點框用全域 `:focus-visible`（3px、offset 2px）；在 overflow 容器內的控制項需留 5px 或改負 offset。
- 危險色分兩個變數：--danger（文字與框線）、--danger-solid（白字底色）。
- vendor chunk 只含 react、react-dom、scheduler；封面繪圖程式保持在 lazy chunk（初始 JS gzip 目標 ≤ 90 kB），開局畫面與商城首頁的相依不要靜態匯入 cover/render。

## 封面說明
- 畫布固定 `0 0 320 180`；renderCoverSvg 回完整 svg，以 `id:showTitle` 快取（`clearCoverCache`）；`renderCover` 回 `{ svg, sig, variant }`。禁用圖片、外部字型、filter。
- DrawCtx：`rnd`（遊戲自己的種子）、`fine`（雜點與擾動）、`r`、`ri`（含兩端）、`chance`、`choice`、`p`、`p2`（`{a,b,c}`＝accent ±35°、mid +60° 提亮）、`detail`、`variant`、`jank`、`uid`、`w`、`h`、`sig(name, value)`。
- detail：E=0（純色底、無裝飾、只畫 2–3 形狀）到 A=4（金屬框、角飾、光暈、星點）；元素數量用 detail 限幅。
- variant = floor(rand(seriesSeed, 'variant', salt) × 8)，同系列共用場景；salt 預設 `VARIANT_SALT`，`SALT_OVERRIDE` 目前只有 sword = 53；check:cover 的 variant 種類數失敗就換 salt。
- render 最上層約 70% 加色罩（p2.a / p2.b / p.mid，透明度 0.06–0.18）。
- 構圖寫法：8 個場景函式放陣列，`scenes[c.variant]` 派發；kit.ts 的 `common`、`celestial`、`clouds`、`farRidges`、`skyBg`；至少 6 個 sig 且 ≥3 個值多於 2 種。
- 標題風格依 tags 優先序 gothic、wild、elegant、serif、mono、impact、block、round、sans；位於下方約三分之一，超過 10 全形字寬分兩行。showTitle 預設為 `COVER_SHOW_TITLE`（關）。
- 大小上限：E 3、D 5、C 9、B 13、A 20 KB。系列徽章是 HTML：sequel 顯示羅馬數字、spinoff「外傳」。
- 場景（variant 0–7）：cards＝扇形手牌 / 牌堆與籌碼 / 單張大牌飛出 / 撲克桌俯視 / 牌塔 / 散落飛牌 / 同花順一排 / 牌背特寫；sword＝石中劍 / 雙劍交叉加盾 / 單劍加旗幟 / 劍陣 / 劍與皇冠 / 巨劍斜劈 / 折劍紀念碑 / 劍刃倒影；planet＝氣態巨行星加環 / 岩石行星坑洞 / 雙行星 / 衛星軌道 / 地表看行星升起 / 殖民地圓頂 / 彗星 / 裂開的行星（條紋用 clipPath，id 帶遊戲前綴）；mountain＝日出群峰 / 夜空雪山 / 暴雪 / 孤山倒影 / 火山 / 營地帳篷 / 雲海 / 峽谷；cat＝貓臉 / 新月貓 / 屋頂望月 / 窗台 / 小貓群 / 毛線球 / 貓眼特寫 / 魚骨；food＝拉麵 / 漢堡 / 蛋糕 / 壽司 / 披薩 / 火鍋 / 冰淇淋 / 便當；party＝氣球束 / 派對帽 / 迪斯可球 / 彩帶紙屑 / 蛋糕蠟燭 / 煙火 / 舞台聚光燈 / 禮物堆；ghost＝單隻 / 幽靈群 / 鬼屋窗框 / 墓園月夜 / 提燈 / 南瓜 / 海上船長 / 圖書館；heart＝單心 / 雙心 / 心形氣球束 / 心形鎖與鑰匙 / 心電圖 / 愛心雨 / 花環 / 破碎與修補。其餘 castle、spaceship、forest、city、ocean、robot、dragon、car、farm、skull。
- fallback 只給未知 motif（不含文字的抽象形狀）。
- 隱藏路由 `#/covers`（任何階段、不在導覽）：樣本、全部遊戲、同構圖對照（不分頁，附 id、variant、tier）；遵守成人向開關。
- check:cover 檢查全部 19 種：variant 種類數、sig 欄位數、兩兩 sig 不全同且 ≥90% 配對 ≥3 欄不同、去色與漸層 id 後字串互異；系列前後作 variant 同但字串不同。

## 維護指南
- 新增遊戲：public/data/games.tsv 加一列 → `npm run validate`。
- 調整參數：只改 public/data/meta.json（型別在 src/data/types.ts；特賣相關欄位見 README）→ `npm run check:all`。
- 新增成就：meta.achievements.routes 加一條；若是新指標，改 src/data/types.ts 的 `AchievementMetric`、src/store/achievements.ts 的計算（常數放 meta.achievements.rules）、scripts/check-achievements.ts。
- 新增封面構圖：src/cover/motifs/ 新增一檔、motifs/index.ts 註冊、meta.motifs 加中文名；視需要改 render.ts 的 `SALT_OVERRIDE`、本檔場景清單 → `npm run check:cover`。
- 新增頁面：router.ts 的 PAGES、Shell.tsx 的 TITLES 與 PAGES、lazyPages.ts。
- 改主題色：theme.css → `npm run check:contrast`。

## 已知資料問題
- 2026-12-05 `npm run validate`：300 筆，0 ERROR，22 WARN；tier A 29 / B 38 / C 56 / D 70 / E 107；一般 202 / meme 55 / adult 43。
- WARN 內容：未知 tag 彙總（多與 motif 同名：ocean、robot、food、cat、spaceship 等，載入時丟棄）、部分 description 長度不符、部分 tagline 無中文、3 筆欄位前後空白、300 筆日期非 ISO。

## 未來擴充（目前不做）
- 組合包 Bundle：會讓購買價、單款退款、史低判定變複雜。
- 跨局最佳紀錄：需要 localStorage，須使用者同意。
