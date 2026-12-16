# 前端架构

Vite 构建 React + 严格 TypeScript 单页应用。main 加载 Tailwind 和 i18next，app 连接 React Router 与 Zustand，react-i18next 渲染翻译。Motion 留待演出阶段。Vitest、ESLint、Prettier 负责质量检查。

## 依赖方向

- pages 组合 components，hooks 封装交互。组件按 common、layout、mahjong、game 分组。页面通过 stores 调用业务与 services，展示结果。
- stores 当前只持有语言偏好，App 同步翻译和文档语言。后续保存活动 Session 与展示状态，业务变更委托 core，派生排名不重复存储。
- services 封装浏览器存储、音效和图片导出。public/assets 放可替换文件，locales 放中日文，styles 放全局样式。
- config 集中定义主役、池内外权重、基础分、附加状态与分组权重和加分、等级阈值、绘画映射与默认设置。开始时冻结本场配置并作为输入传递。
- types 放共享类型，utils 放无业务依赖的工具。core 不反向引用页面、React、DOM、Store 或服务。tests 可独立导入核心模块。

## 规划中的 core

session 管理生命周期、玩家、进度和记录，协调以下模块。校验成功后才提交结果，展示层只回放已保存记录。

| 模块    | 输入与职责                                                                  |
| ------- | --------------------------------------------------------------------------- |
| mahjong | 根据目标与事件生成日麻手牌，验证牌型、和牌、役种与状态兼容性                |
| random  | 根据配置与进度选择加权池、保底及循环无放回结果，使用 mahjong 提供的兼容条件 |
| scoring | 根据合法结果与配置计算基础分、附加分、等级，按记录生成排名                  |
| drawing | 根据已确认结果匹配意象、选择素材并描述图层组合，实际绘制交给 UI             |

上述模块尚未实现。
