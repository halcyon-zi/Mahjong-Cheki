# 麻雀チェキ · Mahjong Cheki

面向女仆咖啡店拍立得绘画的纯前端麻将主题抽取项目。V0.1.0 处于阶段 0，仅实现双语首页和设置占位路由。游戏逻辑、素材、存档与离线功能均待开发。

## 运行

建议 Node.js 24 LTS 和 pnpm 10.30.3。本机若未配置全局工具，可先在项目根目录的 PowerShell 执行 `$env:Path="$PWD\.tools\bin;$env:Path"`。该便携目录仅当前机器可用，不提交 Git。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的地址。从 / 切换语言，点击设置进入 /settings，再返回首页。刷新后默认中文。生产静态托管需将前端路径回退到 index.html。

- pnpm typecheck、pnpm lint、pnpm format 分别检查类型、检查规范、写入格式化结果。
- pnpm test 单次运行，pnpm test:watch 持续监听。
- pnpm build 检查类型后输出 dist，pnpm preview 本地预览构建。

## 技术与结构

React + TypeScript + Vite，Tailwind CSS、Zustand、React Router、Motion（预留）、i18next 与 react-i18next。使用 Vitest、ESLint 和 Prettier。精确版本见 pnpm-lock.yaml。

- src/main.tsx 为入口，app 负责组装与路由，pages、components、styles 负责展示。
- src/core、config、types 预留领域逻辑、配置和类型。stores、services、hooks、utils 分别管理状态、浏览器服务、交互和工具。
- src/locales 包含 zh-CN 和 ja-JP，src/tests 存放测试。public/assets 预留静态资源。

开发前阅读 [代理约束](AGENTS.md)、[产品](docs/PRODUCT_SPEC.md)、[规则](docs/GAME_RULES.md)、[架构](docs/ARCHITECTURE.md)、[路线](docs/ROADMAP.md)、[界面](docs/UI_GUIDELINES.md) 和 [素材](docs/ASSET_GUIDELINES.md)。
