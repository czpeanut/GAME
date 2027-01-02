# AGENTS.md — 焦土台灣：焦土歸途 Multi-Agent 協作與溝通規範

本文件定義多個 AI Agent（與人類開發者）在 `/home/antigravity/czpeanut/GAME` 共同開發 **《焦土台灣：焦土歸途》** 時的模組邊界、介面契約、檔案鎖定規則與交接流程。所有參與開發的 Agent 在修改程式碼前，必須先閱讀本文件與「共用交接看板」。

---

## 1. 專案總覽與技術限制

- **遊戲類型**：繁體中文 3D 第一人稱生存動作射擊遊戲（7 章劇情 + 2 結局）。
- **視覺風格**：墨線廢土畫風（Ink-Line Wasteland：即時景深輪廓與折線墨線後製、暗部排線、紙質感低飽和配保留紅色、手繪感 UI 邊框）。
- **技術架構**：
  - 純原生 **ES Modules**，**無 build step、無 bundler、無外部 npm runtime 相依**。
  - 3D 引擎：`lib/three.module.min.js`（透過 `index.html` 的 `importmap` 對應 `'three'`）。
  - 部署目標：GitHub Pages 靜態託管（根目錄有 `.nojekyll`，路徑必須維持相對路徑）。
  - 測試與自動化鉤子：必須保留 `window.__ok`、`window.__fast`、`window.__q`、`window.__G`、`window.__stop`。
- **語言規範**：所有使用者可見文字、註解與文件一律使用**繁體中文**；保留與本次任務無關的既有註解。

---

## 2. 模組地圖與所有權矩陣

| 檔案 / 目錄 | 職責 | 主要匯出 / 全域介面 | 關鍵相依 | 風險等級 |
|---|---|---|---|---|
| `index.html` | 入口頁面、Canvas、HUD、觸控鈕、過場黑邊與略過鈕、載入畫面 | `#cv`, `#slide`, `#cinebar`, `#skipbtn`, `#hud`, `#card`, `#menu` | `style.css`, `js/main.js` | 高（共享殼層） |
| `style.css` | 墨線廢土 UI、HUD、字幕、過場黑邊、標題卡動畫 | `.sl`, `.cn`, `.t`, `#cinebar`, `#card`, `#skipbtn` | `font/*.woff2` | 中 |
| `js/util.js` | 基礎數學、插值、角度差、亂數、Base64 二進位載入 | `clamp`, `lerp`, `damp`, `smooth`, `angDiff`, `rand`, `pick`, `rng`, `easeIn`, `easeOut`, `easeIO`, `getBin` | 無 | 高（全專案共用） |
| `js/main.js` | 主迴圈、渲染管線、輸入、HUD、存檔、劇情腳本 API、過場播放 | `G`, `G.slides`, `G.card`, `G.say`, `G.frame`, `G.stepOnly` | 幾乎所有 `js/` | 高（總樞紐） |
| `js/motion.js` | 程式化人物動作、雙足 IK、彈簧慣性、揮擊片段、受擊、起身、雙手槍械/重武 IK | `initMotion`, `animate`, `impulse`, `partOf`, `clip`, `guardPose`, `reactPose`, `beginUp`, `stepUp`, `heavyClip`, `heavyHold`, `gunAim`, `gunCarry`, `gunRecoil` | `three`, `util.js` | 高 |
| `js/ragdoll.js` | Verlet 物理布娃娃、關節彎折面约束、回寫骨架 | `Ragdoll` | `three`, `util.js` | 中 |
| `js/actors.js` | `Actor`, `Enemy`, `NPC`, `Drone`, `IFV` AI 與動作狀態機 | `Actor`, `Enemy`, `NPC`, `Drone`, `IFV` | `models.js`, `ragdoll.js`, `motion.js`, `util.js` | 高 |
| `js/player.js` | 玩家移動、近戰/槍械操作、第一人稱雙手 IK、換彈/投擲/包紮、過場運鏡 | `W`, `CAL`, `Player`, `arcPose` | `models.js`, `assets.js`, `util.js` | 高 |
| `js/models.js` | 蒙皮人物建構、武器幾何、車輛與大型靜態道具 | `MB`, `wmat`, `WEAPON`, `weaponGroup`, `weaponMesh`, `BONES`, `makeChar`, `look`, `props`, `carGroup`, `ifv`, `drone`, `ferry` | `textures.js`, `assets.js`, `props.js`, `zhi.js`, `real.js`, `scan.js`, `guns.js` | 高 |
| `js/real.js` | MakeHuman CC0 寫實敵人網格與綁定矩陣載入、LOD 切換 | `loadReal`, `bindReal`, `real`, `realList` | `data/h/*.json`, `assets.js` | 高 |
| `js/zhi.js` | 李致晴雕塑網格（`ZBP` 骨架）與三視圖材質投影 | `loadZhi`, `bindZhi`, `zhiReady`, `ZBP` | `data/z/*`, `assets.js` | 高 |
| `js/assets.js` | 程序化人物零件組合、臉部/迷彩/刺青圖集、第一人稱手部模型 | `TH`, `loadAssets`, `compose`, `RIM`, `charPatch`, `roPatch`, `fpHand`, `fpArm`, `fpUpper`, `charAtlas` | `data/models.json` | 中 |
| `js/slides.js` | 2D 分鏡過場動畫引擎（戰情雷達、動態天氣/光影、轉場文字板） | `SLIDES`, `still`, `renderSlide` | `util.js`, `data/s/*.jpg` | 中 |
| `js/music.js` | Crysis 3 風格混合管弦＋電子動態自適應配樂引擎（Web Audio API） | `CrysisScore` | 原生 Web Audio API | 低–中 |
| `js/audio.js` | 音效取樣解碼、空間化混音、環境音、耳鳴、配樂橋接 | `Sound` | `util.js`, `music.js`, `data/sound.json` | 中 |
| `js/levels.js` | 七章關卡建構、敵人與物品配置、劇情對話與 3D 過場腳本 | `LEVELS`, `FRAGS` | `sr.js`, `models.js`, `world.js`, `ship.js`, `scan.js`, `textures.js` | 高 |
| `js/ships.js` | 船艦幾何（`Mesher`、客貨滾裝船 `ropax`），序幕與終章港口共用 | `Mesher`, `ropax` | `util.js` | 低 |
| `js/beach.js` | 序幕枋寮海岸：海浪、船團、低面數部隊、照明彈、砲擊、無人機蜂群（只在第一章 stage 0 建立，`S.beach.end()` 釋放） | `beach`, `slope` | `models.js`, `motion.js`, `util.js` | 中 |
| `js/blast.js` | 爆炸火球、濃煙、蕈狀煙柱、碎塊拖尾、震波。`fx.boom()` 內部使用；`erase()` 在墨線之後呼叫，擦掉煙霧後方的輪廓線 | `Blast` | `three` | 中 |
| `js/ride.js` | 機車操控（壓車、甩尾、追車／第一人稱鏡頭、上下車、揮擊、撞擊）與速可達模型。`player.ride` 有值時 `Player.update` 交給它 | `Bike`, `scooterMesh` | `models.js`, `player.js` | 中 |
| `js/rides.js` | 全章節通用的可騎機車：`pickRides(w)` 在街車合批前挑出有鑰匙的車（`EXTRA` 可指定位置），`setupRides(G)` 建模型與互動點，`clearRides(G)` 換關時清理；致晴在 `follow` 時靠近會上後座（`mode='ride'`） | `pickRides`, `setupRides`, `clearRides` | `ride.js`, `fleet.js` | 中 |
| `js/bridge.js` | 第二章「雙園大橋」（`LEVELS[8]`，`side:1, at:0, next:9`，由省道 `next:8` 接過來）：林警員父子、檢查哨放火、投降、炸藥與 III 級背心；`heap`（雜物路障）、`policeCar`、`team`（四人隊形） | `makeBridge`, `heap`, `policeCar`, `team`, `meet` | `sr.js`, `ch1.js` | 中 |
| `js/river.js` | 高屏溪河面：濁水順流繞過沙洲、橋墩尾流、芒草、漂流木、流水聲 | `river(w,{z0,z1,y,piers,sd})` | `three`, `textures.js` | 水往 -x 流；低畫質自動減面 |
| `js/bgm.js` | 五首作者配樂（`data/mu_calm／iron／battle／fury／pursuit.json`）；`G.music(曲名, 鎖定)` 指定，`null` 回到預設，`none` 靜音；沒指定時平常放 calm、戰鬥交給 `music.js` | `Bgm` | `util.js` | 每個 stage 開始會清掉指定 |
| `js/linyuan.js` | 第二章「林園工業區」（`LEVELS[9]`，`next:10`）：消防分隊、石化廠、控制大樓、兩台機車追逐 | `makeLin`, `trio` | `haz.js`, `mad.js`, `ride.js` | 追逐續打點用 `G.save.pw=1`；烘焙只涵蓋步行區（`giBounds`）；改步行區幾何要重烘 9 |
| `js/airport.js` | 第二章「小港機場」（`LEVELS[10]`，`next:1`）：六處破壞目標、兩棲突擊車、離開結算 | `makeAir` | `tank.js`, `haz.js` | 破壞數寫入 `G.save.air`，最終章 `airWave` 依此增加裝甲車；無此值時最終章維持原樣；沒有烘焙檔 |
| `js/tank.js` | 可駕駛的兩棲突擊車（`p.ride` 介面同機車，另有 `isTank`、`armor`） | `Tank`, `amph` | `models.js` | 主砲會走 `G.explode`，破壞判定需傷害 ≥140 |
| `js/fab.js` | 第四章「南科」整章（`LEVELS[3]`）：聯外道路、廠內、中央辦公室、集中營；可調閱文件 `DOC` | `makeFab` | `sr.js` 等 | 文件介面用 `G.doc(標題,內文)`；已讀清單存 `G.save.fab` |
| `js/budai.js` | 第五章「布袋鎮」整章（`LEVELS[4]`）：台17線、小巷、廟口、抽油車 `CARS`、綁人 `snatch`、可選防守 `defend`；進度存 `G.save.bd` | `makeBudai` | `mil.js`, `shield.js` | 改場景後要重烘 `data/gi/4.png`、`4l.png` |
| `js/hill.js` | 第六章「古坑山區」整章（`LEVELS[11]`，`at:4, next:12`）：開車上山、攔檢、聚落、食堂、配對、溪谷；`Cult` 繼承 `Faction`，玩家動手即圍攻全滅 | `makeHill`, `Cult` | `terra.js`, `flora.js`, `van.js`, `mil.js` | 沒有烘焙檔；屋內地形要用 `hf.cut` 壓低 |
| `js/hill2.js` | 第六章後半（段落 4–11）與新增場景：小木屋、托育營、兌換所、舞台、後山；積分簿 `LG`、巡邏 `sneak`、被發現 `raid`、陣型 `phalanx`、追車 `Hunt`、綁人 `tie` | `extra`, `more`, `tie` | `hill.js`, `van.js`, `mil.js` | 每段開頭用 `base()` 清場並切換時段 `LT` |
| `js/drive.js` | 第六章尾聲「往北的路」（`LEVELS[12]`，`next:13`）：清晨開車、車內對話。道路每 360 公尺循環（`Belt`），一次性的廢車與路標用 `put()` 依前方距離放置 |
| `js/taichung.js` | 第七章「台中市區」（`LEVELS[13]`，`at:5, next:14`）：雙向四線大馬路、台灣大道、百貨公司、綠園道、圓環會合五段；匯出 `Roc`、`busy()`、`team()`、`stay()`、`shot()` 給後半關用 |
| `js/taichung2.js` | 第七章後段「往安全區」（`LEVELS[14]`，`next:6`）：文心路砲擊、金融大樓中庭的迫砲組與特戰清場、防火巷、三號檢查哨（散兵收容）、指揮所 |
| `js/citykit.js` | 台中城市工具：`hi()` 現代高樓（裙樓＋塔樓，`b:[[x,y,z,r]]` 為炸開的缺口）、`ave()` 大馬路、`mrt()` 捷運高架、`spill()` 瓦礫、`hulk()` 燒毀裝甲車 |
| `js/warfx.js` | `war(G,o)`：遠處交火、隨機落彈（`shell()` 先哨音後落地，不會直接砸在主角身上）、戰機 `fly()`、遠景武裝直升機中隊；`W.off`／`S.hush` 暫停 |
| `js/terra.js` | 山坡高度場，掛在 `w.hf`，地面高度、碰撞、射線都會跟著它 | `Terra` | `three` | 只有第 11 關使用 |
| `js/flora.js` | 竹、闊葉、檳榔、蕨、咖啡、茶等植栽（合批） | `Flora` | `three` | 低 |
| `js/van.js` | 可駕駛廂型車（`p.ride` 介面同機車），V 切換車外視角 | `Van` | `ride.js` | 停車里程由 `S.stop` 決定 |
| `js/mil.js` | 民兵陣營：`Faction`（`G.mil`，狀態 wary/ally/host/cold）、`Mil`、可對話平民 `folk`/`chat` | `Faction`, `Mil`, `folk`, `chat`, `gearUp` | `actors.js` | 敵對時由 `turn()` 換成敵人 `mil`／`milg` |
| `js/shield.js` | 鎮暴盾 `riot`、重型防彈盾 `bps` 模型；擋傷規則在 `player.damage()`，子彈帶 `rf` 代表步槍彈 | `shieldMesh` | `three` | 低 |
| `js/haz.js` | 場景傷害：火焰／蒸氣噴口、火海、漏電、墜落管線、毒煙粒子、防毒面具、同行機車 `Escort` | `Haz`, `flames`, `wearMask`, `Escort` | `ride.js` | `p.inv.suit` 為防火衣，火焰傷害剩 18% |
| `js/mad.js` | 毒煙致瘋的敵人 `mad`：發呆、尖叫、衝刺、撲擊；不逃、不試探 | `initMad`, `madStep` | `actors.js` | 外觀 `w1`（戴安全帽）`w2 w3 w4 w5`；安全帽位置與大小在 `HEAD` |
| `js/kport.js` | 第三章「高雄港」（`LEVELS[2]`）：貨櫃場、哨點外圍、小門遇特戰、跟隊穿過哨點 | `makePort` | `sof.js` | 貨櫃一律用 `stack()` 由地面往上疊，不可懸空 |
| `js/sof.js` | 陸軍特戰隊員：警戒區、兩發點放、換彈、手勢、整隊推進 | `op`, `bound`, `clean` | `actors.js` | 人物 `f1`、`f2`，武器 `t91` |
| `js/harbor.js` | 第二章後段「旗津港區」（仍是 `LEVELS[1]`）：沉船、港務辦公室、暴民營地、失控段的關卡腳本 | `harborBuild`, `harborStages` | `fury.js`, `bridge.js` | 中 |
| `js/fury.js` | 失去理智狀態 `G.fury`：眩光雜音 `shock`、近戰加倍與減傷（在 `player.js`）、追擊屍體 `body`、肢體變形 `breakLimb`（`e.brk`，由 `ragdoll.js` 套用）、血汙 `e.bl`（經臉部骨頭矩陣第二欄送進 `real.js` 著色器）、畫面 `fury`／`spl`（`fx.js`） | `startFury`, `shock`, `breakLimb`, `bloody` | `three` | 中–高 |
| `js/road.js` | 騎車關卡「第一章後段　台17線」。放在 `LEVELS[7]`，`side:1, at:0, next:1`；第一章用 `next:7` 接過來，章節選單依 `at` 排序 | `makeRide` | `ride.js`, `sr.js`, `ch1.js` | 中 |
| `js/ch1.js` | 第一章加細：玄靈宮 `temple`、廠房 `factory`、撤退車陣／檢查哨／魚塭等 `dressCh1`（自帶亂數，不影響關卡 `w.rnd` 順序） | `temple`, `factory`, `dressCh1` | `sr.js` | 低 |
| `js/face.js` | 臉部表情：眨眼、嘴型、怒、懼。數值放在骨架第 18 根骨頭（`mesh.userData.face`），著色器用 `getBoneMatrix(17.)[0]` 取用；`G.say` 會依名字找說話者 | `Face`, `faceBone`, `speaker` | three | 低 |
| `js/world.js` | 關卡網格、碰撞盒、視線/射線查詢、尋路 Flow Field、燈光 | `World`, `sky`, `skyTex`, `coneMat`, `mergeStatic` | `dress.js`, `scan.js`, `gi.js` | 高 |
| `js/fx.js` | 粒子、血跡貼花、雨/沙/灰燼、SSAO/SSR、墨線與最終後製著色器 | `FX`, `Post` | `textures.js`, `util.js` | 中–高 |
| `js/gi.js`, `js/far.js`, `js/dress.js`, `js/tw.js`, `js/st.js`, `js/sr.js`, `js/scan.js`, `js/guns.js`, `js/cars.js`, `js/moto.js`, `js/fleet.js`, `js/props.js`, `js/ship.js`, `js/pile.js`, `js/textures.js` | 場景烘焙光線、遠景、台灣街景建築與招牌、載具、掃描道具、槍械外觀、貼圖 | 各模組專責匯出 | `three`, `util.js` | 低–中 |
| `data/` | 烘焙模型、貼圖、音效與過場插畫（`models.json`, `props.json`, `sound.json`, `gi/`, `h/`, `p/`, `s/`, `t/`, `z/`） | 靜態資產 | — | 高（只讀除非重建管線） |

---

## 3. Agent 角色分工與寫入邊界

| 角色 | 職責 | 可寫檔案 | 只讀參考 |
|---|---|---|---|
| **Coordinator / Architect** | 拆解任務、維護介面契約、合併跨模組改動、更新本看板 | `AGENTS.md`, `index.html`, `js/main.js`（介面整合） | 全專案 |
| **Character & Animation Engineer** | 修復骨架 IK、步伐狀態機、持槍/近戰/受擊/倒地/起身、第一人稱手臂動作 | `js/motion.js`, `js/ragdoll.js`, `js/actors.js`, `js/player.js` | `js/models.js`, `js/real.js`, `js/zhi.js`, `js/assets.js` |
| **Cinematics & Narrative Director** | 設計 2D 分鏡動畫、章節標題卡、3D 過場運鏡與角色演戲節奏 | `js/slides.js`, `style.css`（過場區塊）, `js/levels.js`（過場/姿勢區塊） | `data/s/*`, `js/main.js`, `js/player.js` |
| **Audio & Music Composer** | 設計與調整動態配樂、轉場提示音、音效混音與閃避曲線 | `js/music.js`, `js/audio.js` | `js/main.js`, `data/sound.json` |
| **World & Tech Artist** | 場景結構、台灣街景道具、貼圖材質、墨線後製 Shader 調校 | `js/world.js`, `js/tw.js`, `js/st.js`, `js/fx.js`, `js/cars.js`, `js/moto.js`, `js/guns.js`, `js/far.js`, `js/dress.js` | `data/*` |
| **QA & Verification Engineer** | 語法檢查、數值骨架驗證、瀏覽器自動化巡檢、回報 Bug | 僅測試腳本（置於 scratch 目錄，不污染 repo） | 全專案 |

---

## 4. 協作溝通與交接協議

### 4.1 任務指派單範本（Task Brief）

任何派發給子 Agent 的任務應包含下列 5 欄：

```markdown
- **Owner**：（角色名稱）
- **Allowed Files**：（精確列出可編輯檔案，不得越界）
- **Interface Contracts**：（本任務需遵守或新增的函式簽章與參數格式）
- **Do-Not-Touch**：（禁止修改的檔案、既有全域鉤子或素材）
- **Acceptance Criteria**：（具體可驗證的完成條件與測試指令）
```

### 4.2 核心跨模組介面契約（Interface Contracts）

#### A. 骨架與動作契約（`js/motion.js` ↔ `js/actors.js` / `js/levels.js`）
呼叫 `animate(a, dt, S)` 時，`S` 狀態物件欄位定義如下：

| 欄位 | 型別 | 意義 |
|---|---|---|
| `st` | `'' \| 'fight' \| 'gun'` | 站姿與骨盆/雙腳張距模式 |
| `pose` | `(T0, ti) => void` | 上半身（或 `fk:true` 時含雙腿）目標歐拉角覆寫函式 |
| `hip` / `hr` | `[x,y,z]` | 骨盆位移與旋轉偏移 |
| `feet` | `[[xL,zL],[xR,zR]]` | 站立腳掌預設偏移（公尺） |
| `foot` | `[specL\|null, specR\|null]` | 單腳 IK 覆寫：`[tx, ty, tz, weight, pitch]` |
| `plant` | `boolean` | 強制雙腳踩地不進入循環步態 |
| `fk` / `fkw` | `boolean / 0..1` | 停用雙腿 IK 並使用 FK 姿勢（倒地/起身過渡用） |
| `crouch` | `0..1` | 蹲伏權重 |
| `drop` | `number` | 額外骨盆下沉（公尺） |
| `k` / `hk` | `number` | 上半身 / 骨盆彈簧剛度 |
| `look` / `lw` | `{x,y,z} / 0..1` | 視線目標世界座標與權重 |
| `grip` | `boolean` | 啟用左手 IK 扶槍 / 握柄（**嚴禁無條件設為 `true`**，逃跑、畏縮、踢擊、閒置動作時必須關閉） |
| `gun` | `{h, d, p?, k?, roll?}` | 右手分析式槍械 IK 目標（角色局部座標 `h` 為握把、`d` 為槍口方向） |
| `wp` / `wk` | `{h, d, p?, e?, abs?} / number` | 雙手重武器（大鎚/斧）IK 目標 |
| `still` | `boolean` | 靜止模式（屍體用：關閉呼吸、身體搖晃與隨機轉頭） |

輔助匯出函式：
- `gunAim(S, wk, elev = 0)`：設定標準側身瞄準骨架與 `S.gun` / `S.grip`。
- `gunCarry(S, wk)`：設定戰術低姿持槍（Low-Ready）骨架與 `S.gun` / `S.grip`。
- `gunRecoil(a, k = 1)`：觸發角色槍枝視覺後座力上揚與後退。

#### B. 音樂與音效契約（`js/audio.js` / `js/music.js` ↔ `js/main.js` / `js/levels.js`）
透過 `G.audio` 操作，呼叫前不需自行判斷 `ctx` 是否存在：
- `setVol(v)`：主音量（0–1）。
- `setMusicVol(v)`：獨立背景音樂音量（0–1）。
- `setMood(mood, opt?)`：切換音樂情緒，支援 `'menu' | 'intro' | 'explore' | 'tension' | 'combat' | 'boss' | 'emotion'`，`opt` 可含 `{chapter, hope, ending}`。
- `setIntensity(combat, tension, boss)`：每幀傳入交戰度（0–1）、警戒張力（0–1）與 Boss 旗標（boolean），驅動自適應編曲層次。
- `cue(name)`：觸發單次過場／事件音效，支援 `'card' | 'alert' | 'clear' | 'death'`。
- `duckMusic(k)`：對話或巨響耳鳴時的音樂閃避（0–1）。

#### C. 過場演出契約（`js/slides.js` / `js/main.js` / `js/player.js` ↔ `js/levels.js`）
- `G.slides(key)`：播放 `'intro' | 'std' | 'true'` 分鏡過場；自動預載圖片、顯示電影黑邊與略過提示、淡入淡出轉場。支援 `window.__fast`。
- `G.card(kicker, title, sub)`：顯示章節標題卡並觸發 `G.audio.cue('card')`。支援點擊略過與 `window.__fast`。
- `G.say(lines, {cine})`：
  - `cine` 可傳 `true` 或物件 `{look, pos, fov, hold, mood, hope}`。
  - `pos` 為選填鏡頭世界座標（平滑推鏡）；`fov` 為選填電影焦距（預設 `58`）；`mood` 可臨時切換過場配樂並於結束後自動恢復。
  - 對話期間自動呼叫 `G.audio.duckMusic(1)`。

### 4.3 檔案鎖定與衝突解決規則

1. **單一寫入者原則**：同一時間禁止兩個 Agent 平行修改同一檔案（特別是 `js/main.js`、`js/levels.js`、`js/actors.js`、`style.css`）。
2. **向後相容原則**：新增參數一律放在 `opt` 物件或給預設值，禁止移除既有匯出函式或破壞既有呼叫端。
3. **共享檔變更通知**：任何需要修改 `index.html`、`js/main.js`、`js/util.js` 或 `AGENTS.md` 契約欄位的變動，必須同步告知 Coordinator 並在下方交接看板登記。
4. **交接紀律**：每輪工作結束前，需附上修改檔案清單、公開 API 異動、以及實測通過的驗證指令結果。

### 4.4 共用交接看板（Shared Handoff Board）

- 2027-01-03（Claude）：依作者要求**濁水溪（5）封存**，主線直接進台中。台中街景改為寬馬路＋新大樓（參考台灣大道、文心路），只有小巷維持舊透天寬度；店名與建案名一律虛構。新增第 14 關到安全區為止，之後仍接最終章（6），中間劇情等作者。軍中用語：散兵、散兵收容點、避免誤擊。
- 2027-01-03：配樂整體調大。`bgm.js` 加 `cp` 壓縮把安靜段落補起來、總量 v*1.4；`music.js` 動態配樂 vol*1.5；主輸出最後加限幅 `lm`。對白時只壓低約三成。
- 2027-01-02（Claude）：**主線順序改為** 古坑 → 往北的路（12）→ 台中市區（13）→ 最終章（6）。濁水溪（5）移出主線（`hide:1`，程式保留），碎片 M-05／T-05 移到台中。小嵐改為同行（古坑段 9 起），持 `xbow`；雅涵持 `revolver`，兩人用 NPC `follow` 模式還擊，射擊節奏在 `actors.js` 的 `NW`。車內固定鏡位 `van.cutTo({p,y,t,fov})`，後座乘客 `new Van(...,{rear:[...]})`，`van.auto=1` 自動駕駛。敵人 `o.war:1` 會先打國軍，被主角打中才轉身。劇情停在與國軍小隊會合，會合後直接接最終章，中間等作者補。
- 2027-01-02（Claude）：第六章補完到逃離山區（12 段），小嵐留在山上；最終章兩句「小嵐在船上」的舊台詞已改掉。新 API：`n.seat=.45` 坐在椅子上（舊的 `n.sit` 是蹲跪）、`G.relight(E)` 換時段、`p.hol=1` 收起武器、`p.zap()` 觸電、敵人 `o.frm` 指定站位、`w.hf` 關卡不貼街景廣告。新武器 `estick` 電擊棍、`xbow` 十字弓（敵用）、`k3` T75K3（9mm，`tap` 卡彈再扣一次排除）。
- 2027-01-02（Claude）：槍械平衡：T112 加消音器（`sup`，`snd` 15）並附滿四個備用彈匣；`qbz` 威力、準度、後座下調；手槍舉槍 .30–.40 秒。地上的槍點按「蒐集子彈」、長按換槍，口徑用得上時走過自動退彈；劇情必拿的槍要加 `keep:1`。
- 2027-01-02（Claude）：新增第六章「古坑山區」（索引 11，布袋之後、濁水溪之前），濁水溪改稱第七章。劇情目前停在降兵對白，標題卡「未完待續」後接濁水溪，後續等作者。過場鏡頭帶 `cut:1` 會直接切鏡、不滑動；`G.sayOff=1` 可中止進行中的對白（換關自動清除）；`G.deadMsg` 可指定死亡訊息。持盾時盾緣依武器位置限制，改槍械大小不需另調。
- 2027-01-02（Claude）：第五章改為布袋鎮（原民雄老家環節移除，雅涵與念念的重逢移到布袋廟口）。新增民兵陣營、自製武器 `kspear`／`spg`、盾牌（B 鍵）、抽油 10 公升離開、可選三波防守。`env.gif` 可調各關間接光下限（預設 .07）。燒毀車輛材質改用 `burn`。
- 2027-01-02（Claude）：**生成規則**：`G.spawn` 在遊玩中若目標點在玩家視野內，會自動改到附近看不到的可達點再走到定位（`G.seen`／`G.spot`）；演出需要留在原位時傳 `vis:1` 或 `hold:1`。**燈具**：關卡蓋完後 `world.fixtures()` 依天花板／桌面／牆／空地自動替 `w.lamp` 補吊燈、檯燈、壁燈、燈桿，不要再畫裸露光球。
- 2027-01-02（Claude）：林園改為五段（續打點 0–4），`js/linyuan.js` 新增維修廠房、蒸餾塔走道、收容站開場、逃生門接應；面具在該關不限時（`inv.mask9`）；發狂者翻牆用 `e.cl9`；主角自言自語用 `mut()`／`fear()`。南科 `js/fab.js` 作業員一律要有工作站（`S.wp`）與 `chat()` 對話；遠景廠房 `far.js fab()` 已縮小加細。`data/gi/3*、9*` 已重烘。
- 2027-01-01：依作者要求移除**所有環境底噪**（海浪、風、雨、蟲鳴、低鳴、河水、火場轟聲、氣聲）。`audio.ambience()` 只保留殘響設定，**不要再加回任何循環環境音**；載具引擎、人群劇情聲、漏電提示與配樂照舊。人物模型與臉部維持原版（動畫風與臉部美化測試皆已否決）。

| 任務 / 模組 | Owner | 狀態 | 修改檔案 | API / 契約異動 | 驗證結果 |
|---|---|---|---|---|---|
| 建立協作規範文件 | Coordinator | `DONE` | `AGENTS.md` | 定義模組邊界、介面契約、檔案鎖定與交接看板 | 已建立並同步驗證結果 |
| 角色動作模組修復 | Character & Animation Engineer | `DONE` | `js/motion.js`, `js/ragdoll.js`, `js/actors.js`, `js/player.js`, `js/levels.js` | 新增 `gunAim`, `gunCarry`, `gunRecoil`, `S.still`, `S.gun`, `ensureRest`, `lookT`, `gunMode`, `noGrip` | `node --check` 通過；`BP0` 與 `ZBP` 零 `NaN`、待機屈膝 `9.88°`、五種槍械瞄準軸誤差 `0.00°`、左掌誤差 `0.0000m`、屍體靜止漂移 `4.215e-8 rad`、布娃娃倒地起身通過 |
| 過場動畫與電影 UI 升級 | Cinematics & Narrative Director | `DONE` | `js/slides.js`, `index.html`, `style.css`, `js/main.js`, `js/levels.js` | 新增 `renderSlide`, `#cinebar`, `#skipbtn`, `G.skipAll`, `cine.pos/fov/mood` | 瀏覽器實測通過：主選單、雷達分鏡、飛機分鏡、電影黑邊、`#sub` 抬升、`#skipbtn` 與 `Esc` 略過、第一章標題卡與 3D 過場正常，零未捕捉錯誤 |
| Crysis 3 風格自適應配樂 | Audio & Music Composer | `DONE` | `js/music.js`, `js/audio.js`, `js/main.js`, `js/levels.js` | 新增 `CrysisScore`, `setMusicVol`, `setMood`, `setIntensity`, `cue`, `duckMusic` | `node --check` 通過；瀏覽器設定面板 `#s-mvol`（「音樂音量」）顯示 `0.75` 且可調至 `0.50` |

| 序幕海灘重做與效能修正 | Claude | `DONE` | `js/beach.js`（新增）, `js/levels.js`, `js/main.js`, `style.css`, `data/gi/0*.png` | 新增 `G.crowd`（`ray`/`shot`/`blast`）、`G.lights`、`G.keep()`、`G.save.pw`（序幕已守住波數）、`G.card(a,b,c,img)` | 場景面數 636 萬降到 124 萬；序幕全程與七章自動過關通過 |
| 人物表情、國軍模型、第一章加細 | Claude | `DONE` | `js/face.js`、`js/ch1.js`（新增）, `js/real.js`, `js/zhi.js`, `js/actors.js`, `js/levels.js`, `data/h/*.json`, `data/gi/0*.png` | `major` 改用寫實模型 `r1`–`r3`；`data/h` 全部重產（含表情位移，欄位 `fs/nf/fi/f`）；第一章 `giBounds` 擴到全圖並重烘。改第一章靜態幾何、燈光後要再重烘 |
| 雅涵、念念、老主席與平民換寫實模型 | Claude | `DONE` | `js/models.js`, `js/real.js`, `js/levels.js`（第五章重逢、終章醫院鏡頭）, `data/h/{fy,fn,fc,c1,c2,fs,fp}.json`, `data/s/{home,port,airport,tunnel}.jpg` | `data/h` 可帶 `bp`（各人自己的骨頭位置）與 `sc`（身高縮放），`makeChar` 自動採用；`civ`／`suit`／`cop` 也改用寫實模型；新增 `addReal(k, low)` | 七章自動過關通過。`data/s` 的手繪插畫（beach、ship、plane、dusk 等）不可用重拍工具覆蓋 |
| 序關重編（更黑、共軍先打照明彈、六六火箭、滑翔炸彈、清掃小隊） | Claude | 完成 | `js/beach.js` 可見度全由 `B.flare` 控制（天空、霧、船、海面），新增船燈或光源請跟著它；`B.star(x,z,1)`＝共軍照明彈；蜂群與後撤已移除；`G.save.pw=6` 為轟炸後續打點；六六火箭是新武器 `law`，紅隼仍是 `rocket` |  |  |
| 佑任遇到暴民的憤怒 | Claude | `DONE` | `js/main.js` 的 `G.rage(e,倒地?)`：前三章打中／打倒暴民時佑任吼台詞，有冷卻、不重複、字幕出現時不插話；第一章攔路段佑任會邊說邊走近；第一、二章暴民相關台詞改寫；致晴相遇那段改成與新序關一致 |  |  |
| 暴民重傷爬行、逃跑、哀嚎 | Claude | `DONE` | `js/actors.js`（`canWound`/`wound`/`suffer`/`cry`、狀態 `crawl`）、`js/motion.js` 的 `crawlPose`、`js/audio.js` 的 `howl`/`moan`；`e.crit=1` 代表已失去戰力，算清場、算在場敵人數時要排除；有 `brave`、`script` 或是頭目的不會進入重傷 |  |  |
| 爆炸重作、砲擊彈道、船隻下場、拒馬邊界、掩體加高、墨線修正 | Claude | `DONE` | `js/blast.js`（新增）、`js/fx.js`、`js/beach.js`（`B.shell` 曳光彈道、`B.fates`／`B.strike` 每波後沉船或燒毀；地形凹坑已移除，不要再加）、`js/ch1.js` 的 `juma`／`edgeCh1`、`js/models.js` 的 `sandbags` 一律 1.19 公尺；第一章已重烘 |  |  |
| 超商騷動、機車鑰匙、台17線騎車段 | Claude | `DONE` | `js/ride.js`、`js/road.js`（新增）、`js/levels.js`（`mobCh1`、第一章結尾改為 `next:7`）、`js/main.js` 過關流程讀 `L.next`；騎車續打點用 `G.save.pw`（0–3）；該關沒有烘焙檔，載入時的 404 屬正常 |  |  |
| 各章路邊機車可騎、極速 105、撞人分級 | Claude | `DONE` | `js/rides.js`（新增）、`js/ride.js`、`js/fleet.js`、`js/main.js`、`js/actors.js`（`h.fly`＝撞飛）；劇情用 `p.pos.set` 移動玩家時會自動下車；`G.ride`＝目前騎的車、`G.rode`＝本關騎過車 |  |  |
| 第二章改寫：雙園大橋、旗津沉船、林警員父子、失控段 | Claude | `DONE` | `js/bridge.js`、`js/harbor.js`、`js/fury.js`（新增）、`js/levels.js`（`LEVELS[1]` 整章換掉，黑龍幫與鐵橋收費站已移除）、`js/road.js` 結尾、`data/h/fk.json`（小宇）與 `fq.json`（林警員）、第二章已重烘；新物品 `armor3`、`tnt`；NPC 新欄位 `noFight`、`fo`（隊形）、`sit` |  |  |
| 高屏溪河面重作、招牌字超出板面自動縮小 | Claude | `DONE` | `js/river.js`（新增）、`js/bridge.js`、`js/world.js`（`fitText`）、`js/levels.js` 兩塊牆面字位置 |  |  |
| 四首配樂、第三章重構、父子段改小通道、暴民槍法變差、血汙減量 | Claude | `DONE` | `js/bgm.js`、`js/kport.js`、`js/sof.js`（新增）、`js/harbor.js`、`js/fury.js`、`js/actors.js`、`js/guns.js`；毒氣關與雷射封鎖線已移除，碎片 M-02 刪除、T-01 移到貨櫃場西側；GI 1、2 已重烘 |  |  |
| 失去理智段改成自動走到營地 | Claude | `DONE` | `js/fury.js`（`autoWalk`，執行中為 `G.auto`）、`js/player.js`、`js/harbor.js`、`js/main.js` |  |  |
| 插入林園工業區、小港機場兩關，最終章載具連動 | Claude | `DONE` | `js/linyuan.js`、`js/airport.js`、`js/tank.js`、`js/haz.js`、`js/mad.js`（新增）、`js/levels.js`（`airWave`）、`js/bridge.js`、`js/harbor.js`、`js/bgm.js`、`js/rides.js`；順序：雙園大橋 8 → 9 → 10 → 旗津 1 |  |  |
| 第四章南科重構、機場讀檔修正、移除風聲、取消效能優化 | Claude | `DONE` | `js/fab.js`（新增）、`js/kport.js`、`js/levels.js`、`js/main.js`、`js/airport.js`、`js/tank.js`、`js/audio.js`、`data/h/{e1,e2,c3,c4}.json`、`data/gi/3*.png`；爆炸判定改用 `world.onBoom(p,r,dmg)`，不要再包裝 `G.explode`（換關後會殘留）；**人物不可用固定包圍球做視錐剔除**：布娃娃會離開原點，遺體與受擊者會消失 |  |  |
| 旗津動線與林警員段改寫、高雄港哨點守軍移到牆頂、T112 步槍 | Claude | `DONE` | `js/harbor.js`（`LEVELS[1]` 變 5 段：0 招待所、1 沉船、2 繞過營地、3 林警員、4 營地；`horde` 被發現後無限出人、`blackouts` 斷片、`mumble` 碎念）、`js/fury.js`（`A.replan`）、`js/kport.js`（`post` 牆頂守軍）、`js/guns.js`／`js/player.js`（`t112`，紅點高度用 `dy`／`dz`） |  |  |
| 特戰隊對白改版（情報交代、機場分支、保槍）、最終章任務完成無線電 | Claude | `DONE` | `js/kport.js` 的 `door()` 依 `G.save.air`／`G.save.airTk` 分支；`js/levels.js` 的 `sofWin()`；特戰隊設定：代表末日中的安全感，**沒有陣亡隊友** |  |  |

**效能紅線**：背景群眾不可直接用 `makeChar` 的原始網格做 `InstancedMesh`（每人約 2.8 萬面），一律走 `beach.js` 的 `decimate()`；單一場景總面數請控制在 200 萬以內。
**光照烘焙**：更動關卡 `bounds` 或靜態幾何後，`data/gi/<章>.png` 與 `<章>l.png` 必須重烘，否則整章間接光會錯位。

---

## 5. 關鍵技術規範與避坑指南

1. **角色骨架與武器座標系**
   - 角色根節點局部座標：`+Z` 朝前、`+Y` 朝上、`+X` 朝左（左手在 `+X`、右手在 `-X`），所有骨骼 `rotation.order = 'YXZ'`。
   - 武器模型原點在右手握把，局部 `-Z` 為槍口前方、`+Y` 為瞄具上方、`+X` 為右側。
   - 三套人物網格來源共用同一組 17 根骨名，但靜止臂軸向量不同：
     - `BP0`（程序化人物與 `real.js` MakeHuman 敵人）
     - `ZBP`（`zhi.js` 李致晴：上臂與前臂非垂直向下）
     - **規定**：IK 必須透過快取靜止軸偏移四元數補償（`uaRest` / `faRest`），**不要為了修正動作去改動 `zhi.js` 的頂點蒙皮權重**。
2. **數值穩定性**
   - `util.js` 的 `clamp(NaN)` 會回傳 `NaN`；所有除法分母必須加下限（如 `Math.max(1e-5, ...)`），所有向量 `.normalize()` 前必須檢查 `lengthSq()`。
   - `motion.js` 步態切換（`!gaitOn ↔ gaitOn`）必須重置或延續 `f.u0` / `f.tm` / `f.du`，避免 `undefined` 產生 `NaN`。
   - 視角與鏡頭彈簧在低幀率下必須切子步或限制 `dt <= 0.05`。
3. **記憶體與共用資源**
   - 共用材質與幾何會標記 `_shared` 或 `_sharedGeo`；切關卡時由 `disposeLv()` 清理，不可任意覆寫全域共用材質。
   - 動態產生的 Web Audio 一次性節點必須設定 `stop()` 時間，避免長時間遊玩累積節點。
4. **Web Audio 解鎖與暫停**
   - 瀏覽器在第一次使用者手勢（`pointerdown` / `keydown`）前會鎖定 `AudioContext`；排程器必須檢查 `this.on` 與 `ctx.state === 'running'`。
   - 遊戲暫停時 `G.audio.ctx.suspend()`，恢復時 `resume()`，音樂排程器需依 `ctx.currentTime` 自動銜接不爆音。

---

## 6. 驗證清單（Verification Checklist）

每次提交整合改動前，依序執行：

1. **語法檢查**：
   ```bash
   node --check js/motion.js js/ragdoll.js js/actors.js js/player.js js/slides.js js/music.js js/audio.js js/main.js js/levels.js
   ```
2. **骨架與 IK 數值測試**（Node + Three.js 模組驗證）：
   - 模擬 `BP0` 與 `ZBP` 跑完待機、步行→奔跑→急停、蹲下、五種槍械 `gunAim`/`gunCarry`、重武揮擊、普通揮擊、受擊、靜止屍體、布娃娃倒地與起身。
   - 確認零 `NaN`、待機膝蓋彎曲角 `< 12°`、瞄準槍口誤差 `< 2.5°`、左手扶槍誤差 `< 0.02m`、屍體靜止不呼吸不轉頭。
3. **瀏覽器實機巡檢**（本地 `python3 -m http.server`）：
   - 確認 `window.__ok === true`，Console 與 WebGL 零錯誤。
   - 驗證設定面板「音樂音量」滑桿運作正常。
   - 驗證片頭分鏡過場（雷達、雨幕、轉場淡入淡出、電影黑邊、略過按鈕）與第一章標題卡及 3D 過場鏡頭。
   - 確認 `git status` 與 `git diff --stat` 無殘留暫存檔。
