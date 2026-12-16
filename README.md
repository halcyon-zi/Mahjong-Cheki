# 麻雀チェキ · Mahjong Cheki

面向女仆咖啡店拍立得绘画的纯前端麻将主题抽取项目。阶段 0～5 已完成。可以从首页创建场次、选择玩家、翻牌结算、查看绘画主题和回看历史。

## 基础玩法

1. 创建场次，输入玩家昵称及每人的抽取轮数。
2. 选择尚有轮数的玩家，开始抽取。可以逐张翻牌，也可以一键翻开。全部翻开后自动进入结算，点击「查看绘画主题」才会展示绘画示意。
3. 继续当前玩家的下一轮，或切换到其他玩家。全部完成后查看总分排行榜，展开任意玩家即可回看各轮结果和绘画主题。
4. 用首页的「继续游戏」恢复未结束的场次，用「历史记录」回看已结束的场次。页面顶部可切换中文和日文。

## 阶段 3～4 · 调试

运行 `pnpm simulate` 输出固定种子下 10,000 场的 JSON 统计。完整测试也会运行模拟。场景及结果见 [模拟报告](docs/SIMULATION.md)。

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
// 演出结束后调用 state().acknowledge(current.pendingId!)，再切换玩家或抽下一轮。
```

刷新后直接读取 pendingResult，禁止为回放再次调用 draw。调用 select(playerId) 自由切换未完成玩家，endEarly() 提前结束，finishedSessions(state()) 查询全部已结束场次。存档只在同一浏览器、同一来源可用，清除网站数据会清除本地记录。

## 配置 v1

可在设置页修改主池和役种权重、基础积分、和牌事件及宣言权重、附加状态积分，以及等级阈值。保存前会校验配置，成功后保存到当前浏览器，仅后续创建的场次采用新配置。点击「恢复默认配置」可将出厂数值用于后续场次。

出厂值定义在 src/config/defaults.ts。开发时可用 createDefaultConfig() 获取独立副本，调用 validateConfig(config) 校验，空数组表示通过。parseConfig(json) 对 JSON 执行结构和业务校验。默认每人 3 轮，界面初始为中文，绘画主题使用临时符号和说明。

## 阶段 2 · 开发调试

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

## 运行

建议 Node.js 24 LTS 和 pnpm 10.30.3。本机若未配置全局工具，可先在项目根目录的 PowerShell 执行 `$env:Path="$PWD\.tools\bin;$env:Path"`。该便携目录仅当前机器可用，不提交 Git。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的地址。生产环境使用 `pnpm build` 的 dist 产物，静态托管需将前端路径回退到 index.html。

- pnpm typecheck、pnpm lint、pnpm format 分别检查类型、检查规范、写入格式化结果。
- pnpm test 单次运行，pnpm test:watch 持续监听。
- pnpm build 检查类型后输出 dist，pnpm preview 本地预览构建。

## 技术与结构

React + TypeScript + Vite，Tailwind CSS、Zustand、React Router、Motion（预留）、i18next 与 react-i18next。使用 Vitest、ESLint 和 Prettier。精确版本见 pnpm-lock.yaml。

- src/main.tsx 为入口，app 负责组装与路由，pages、components、styles 负责展示。
- src/core、config、types 分别承载领域逻辑、配置和类型。stores、services、hooks、utils 分别管理状态、浏览器服务、交互和工具。
- src/locales 包含 zh-CN 和 ja-JP，src/tests 存放测试。public/assets 预留静态资源。

开发前阅读 [代理约束](AGENTS.md)、[产品](docs/PRODUCT_SPEC.md)、[规则](docs/GAME_RULES.md)、[架构](docs/ARCHITECTURE.md)、[路线](docs/ROADMAP.md)、[界面](docs/UI_GUIDELINES.md) 和 [素材](docs/ASSET_GUIDELINES.md)。
