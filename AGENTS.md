# 开发约束

- 开工前读 README、docs/PRODUCT_SPEC.md、GAME_RULES.md、ARCHITECTURE.md、ROADMAP.md 及相关 UI 和素材规范。按用户授权的阶段工作，完成即停。
- 已确定规则不得擅改。冲突和未决问题写入对应文档，修改需求同步更新文档。
- 游戏数值集中在 config。core 使用纯 TypeScript，与 UI、浏览器和 Store 分离。页面和 Store 不实现判定与抽取算法。
- 正式结果必须通过日麻合法性和状态校验。禁止使用非法手牌或模拟结果冒充已完成功能。
- 保持简单、清晰、可维护。严格类型，不用 any 绕过检查。每次修改核心逻辑补充相应测试，覆盖边界与失败情况。
- 提交前执行 pnpm typecheck、pnpm lint、pnpm test 和 pnpm build。
