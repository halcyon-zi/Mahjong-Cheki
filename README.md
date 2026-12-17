# 麻雀チェキ · Mahjong Cheki

**翻开一手麻将牌，给今天的拍立得抽一个绘画主题。**

**[立即游玩](https://halcyon-zi.github.io/Mahjong-Cheki/)** · [浏览役种图鉴](https://halcyon-zi.github.io/Mahjong-Cheki/#/catalog) · [查看本机历史记录](https://halcyon-zi.github.io/Mahjong-Cheki/#/history)

麻雀チェキ是一款为女仆咖啡店拍立得涂鸦设计的网页小游戏，现已上线。用手机或电脑打开就能玩，无需安装或注册，支持中文和日文。游戏会生成并校验每一手和牌，不懂日麻也能参与。

- **想给照片找灵感？** 直接打开图鉴，从 16 个绘画主题里挑一张喜欢的图，再从 6 种幸运时刻里选个小装饰。
- **想和朋友比比运气？** 共用一台手机，[创建场次](#开始一场游戏)后轮流翻牌。每人完成全部轮次都能抽到一次役满，最后按[累计积分](#抽取与计分)排名。

> 想下次接着玩，请用同一台设备、同一个浏览器打开游戏。分享网址不会把你的场次和分数发给朋友。

| 一杯口 · 双子猫猫 | 一气通贯 · 超长猫猫 | 绿一色 · 抹茶森林奇遇记 |
| --- | --- | --- |
| ![双子猫猫](public/assets/themes/iipeikou.jpg) | ![超长猫猫](public/assets/themes/ittsuu.jpg) | ![抹茶森林奇遇记](public/assets/themes/ryuuiisou.jpg) |

## 从翻牌到落笔

假如这轮翻出「一气通贯」，你会在手牌里看到同一种花色的 123、456、789。点开「查看绘画主题」，就能看到「超长猫猫」的画法。沿着照片边缘画一只长猫，沿猫背用汉字写下「一」到「九」。如果还抽到了「立直」，可以在旁边添一根立直棒，或者写上「リーチ！」。

**主役决定画什么，幸运时刻提供小装饰。** 可以照着参考图画，也可以只挑一个喜欢的元素，给照片中的人物留足空间。

## 开始一场游戏

1. **建场。** 首页点「开始游戏」，填写可选的场次名，设置每人轮数（默认 5 轮）。可以先建空场，首抽前至少添加一位玩家。
2. **翻牌。** 点当前玩家或「下一轮」开始抽取。可以逐张翻，也可以一键翻开。全部翻开后自动结算，显示本轮役种、幸运时刻、积分和等级。
3. **看图。** 点「查看绘画主题」阅读关键词和绘画提示，按需打开参考图。想稍后再画，也可以从排行榜回看。
4. **换人。** 玩家按加入顺序，每人连续完成自己的全部轮次。个人结算时可以回看各轮结果。还有人排队时，确认后轮到下一位。
5. **收尾。** 所有人完成后，可以追加玩家继续本场，也可以结束场次查看最终排名。追加的玩家从零分开始，拥有完整轮数和独立保底。结束归档后只能回看。

## 抽取与计分

游戏收录 **16 种主役**。「役」是符合特定条件的和牌组合，「役满」是本游戏中最稀有的一类。

| 类别 | 主役 |
| --- | --- |
| 普通役 | 役牌、一杯口、七对子、对对和、三色同顺、一气通贯 |
| 高级役 | 混一色、小三元、二杯口、清一色 |
| 役满 | 国士无双、大三元、字一色、绿一色、九莲宝灯、大四喜 |

- **每人一次役满。** 完成全部轮次的玩家恰好获得一次役满。如果此前没抽到，最后一轮必出。因此每人只设 1 轮时，人人都会抽到役满。提前结束时，未完成的玩家可能还没抽到。
- **同场共享役满池。** 六种役满抽完一遍才重新入池，追加玩家沿用本场剩余的池子。新场次独立计算。
- **单轮得分**等于主役基础分加上所有合法幸运时刻的分数。即使手牌同时满足其他普通役，也只计主役和幸运时刻的分数。游戏积分独立于日麻对局点数。
- **收藏等级**按单轮得分划分为 N、R、SR、SSR、UR 五档。排行榜按各轮总分从高到低排列，同分并列，例如第 1、1、3 名。

具体概率、状态兼容条件和等级区间见[游戏规则](docs/GAME_RULES.md)。

## 图鉴、设置与存档

- **役种图鉴**无需开场即可浏览。相册和列表收录 16 个主役（01～16）和 6 种幸运时刻（17～22）。按类别筛选，或用中日文名称、称号和编号搜索。主役详情包含示例牌和绘画参考。搜索「立直」或「17」可查看成立条件、默认加分和装饰提示。实际结算按本场配置计分。
- **绘画参考**可预览[普通役与高级役](docs/drawing-reference-preview.png)和[役满的三种姿势](docs/yakuman-reference-preview.png)。
- **语言与音效**可在顶栏切换中文、日文或静音。在设置 → 桌宠管理中导入外部 ZIP 后，匹配昵称即可使用专属头像与桌宠。
- **继续游戏**可恢复最近的未结束场次。抽取时结果就已保存，刷新后可以重新翻开同一手牌。返回首页不会结束场次，在设置中可以另建场次或切换暂存场次。
- **历史记录**可查看已结束场次的成绩卡，展开玩家回看每轮结果。提前结束的场次会标记为未完成，不授予冠军。
- **数值设置**可调整主池和役种权重、基础分、和牌事件与宣言权重、幸运时刻加分及等级阈值。保存时统一校验，修改或恢复默认值仅影响之后新建的场次。

> **存档只保存在当前设备、当前浏览器的同一网站地址下。** 更换域名或端口、从本地切换到线上，都不会自动带上原来的记录。清除网站数据会删除本地存档。设置中的「存档管理」可清空所有场次，同时保留语言和游戏配置。

## 本地运行

项目为纯前端应用，无需账号、数据库或后端服务。建议使用 Node.js 24 LTS 和 pnpm 10.30.3。在项目根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

用浏览器打开终端显示的地址，通常是 [http://localhost:5173/](http://localhost:5173/)。运行期间保持终端开启。下次启动只需执行 `pnpm dev`，依赖有变化时再安装。

如果本机已有项目专用的 `.tools/bin`，但 PowerShell 找不到 pnpm，可先执行 `$env:Path="$PWD\.tools\bin;$env:Path"`。便携工具未提交到仓库。

## 开发与验证

使用 React、TypeScript、Vite、Tailwind CSS、Zustand、React Router 和 i18next。纯 TypeScript 抽取、手牌判定、计分与场次逻辑位于 `src/core`，数值配置在 `src/config`。页面与组件位于 `src/pages` 和 `src/components`，中日文文案在 `src/locales`，插画和绘画参考在 `public/assets`。

| 命令 | 用途 |
| --- | --- |
| `pnpm typecheck`、`pnpm lint` | 检查类型和代码规范 |
| `pnpm test`、`pnpm test:watch` | 运行完整测试或监听变更 |
| `pnpm simulate` | 使用固定种子模拟 10,000 场，输出 JSON 统计，见[模拟报告](docs/SIMULATION.md) |
| `pnpm build`、`pnpm preview` | 构建到 `dist` 并在本地预览 |
| `pnpm format` | 写入格式化结果 |

### GitHub Pages 发布

推送到 `main` 后，[GitHub Actions](https://github.com/halcyon-zi/Mahjong-Cheki/actions/workflows/pages.yml) 自动构建并发布 `dist`。线上资源以 `/Mahjong-Cheki/` 为基础路径，子页面使用带 `#` 的链接，刷新时仍能打开。

### 项目文档

[开发约束](AGENTS.md) · [产品需求](docs/PRODUCT_SPEC.md) · [游戏规则](docs/GAME_RULES.md) · [架构](docs/ARCHITECTURE.md) · [路线图](docs/ROADMAP.md) · [界面规范](docs/UI_GUIDELINES.md) · [素材规范](docs/ASSET_GUIDELINES.md)

<details>
<summary>开发示例 · 场次、配置与手牌校验</summary>

### 场次与恢复

以下示例用于项目内的浏览器开发环境。正式组件可通过 useGame(selector) 访问同一个浏览器 Store，不要在每次渲染时创建 Store。

```ts
import { createGameStore } from '@/stores/game'
import {
  createSession,
  addPlayer,
  nextDrawId,
  pendingResult,
} from '@/core/session'
import { ranking } from '@/core/scoring'

const store = createGameStore(localStorage)
const state = store.getState
if (!state().current) {
  const draft = addPlayer(createSession('第一场'), 'A')
  draft.config.settings.rounds = 3
  state().start(draft)
}
const session = state().current!
if (session.status === 'active' && !session.pendingId) {
  const token = nextDrawId(session)
  state().draw(token)
}
const current = state().current!
console.log(pendingResult(current), ranking(current))
// 演出结束后调用 state().acknowledge(current.pendingId!)，完成个人轮次后自动轮到下一位。
```

刷新后直接读取 pendingResult，禁止为回放再次调用 draw。endEarly() 提前结束，finishedSessions(state()) 查询全部已结束场次。存档只在同一浏览器、同一来源可用，清除网站数据会清除本地记录。

### 配置校验

出厂值定义在 src/config/defaults.ts。开发时可用 createDefaultConfig() 获取独立副本，调用 validateConfig(config) 校验，空数组表示通过。parseConfig(json) 对 JSON 执行结构和业务校验。

### 手牌生成与校验

日麻判定与模板生成已接入正式抽取。以下开发示例可在 Vitest 或项目 TypeScript 中使用，调用者可直接指定目标与完整状态集合。

```ts
import { generateHand, validateHand } from '@/core/mahjong'

const sample = generateHand('iipeikou', ['riichi', 'menzenTsumo'])
const report = validateHand(
  sample.hand,
  sample.context,
  sample.states,
  sample.target,
)
console.log(report.valid, report.errors, report.interpretations, report.yakuman)
```

第三个参数可指定 random（返回 [0,1)）、seat、round、method、open、quad。状态精确匹配，门清自摸需显式传 menzenTsumo。失败抛错，不降级或换役。使用 pnpm exec vitest run src/tests/mahjong.test.ts 单独复现核心测试。生成器不执行主池抽取或计算积分。

</details>

---

© 2026 Halcyon. All rights reserved.
