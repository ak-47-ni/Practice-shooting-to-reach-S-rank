# 项目结构设计

```text
threeejsProject/
├─ assets/
│  └─ models/
│     └─ portalgun/             # 历史资源（当前手枪实现未使用）
├─ docs/
│  ├─ ENVIRONMENT_SETUP.md      # 环境搭建与运行说明
│  └─ PROJECT_STRUCTURE.md      # 项目结构说明
├─ scripts/
│  └─ dev-server.mjs            # 本地开发静态服务器（Node 内置模块）
├─ src/
│  ├─ controls/
│  │  └─ firstPersonController.js # FPS 相机控制（鼠标+键盘+重力）
│  ├─ models/
│  │  └─ pistolViewModel.js     # 程序化手枪模型（第一人称视角）
│  ├─ scenes/
│  │  └─ basicScene.js          # 场景初始化、地板碰撞、持枪挂载
│  ├─ vendor/
│  │  ├─ three.module.js        # 本地 Three.js 核心模块
│  │  ├─ OrbitControls.js       # 历史依赖（当前场景未使用）
│  │  └─ TDSLoader.js           # 历史依赖（当前场景未使用）
│  ├─ utils/
│  │  ├─ collision.js           # AABB 碰撞工具
│  │  ├─ display.js             # 显示相关工具函数
│  │  ├─ movement.js            # 键盘移动意图工具
│  │  └─ viewModel.js           # 持枪挂点参数
│  ├─ main.js                   # 应用入口，挂载场景
│  └─ style.css                 # 全局样式与 HUD
├─ tests/
│  ├─ collision.test.js         # 碰撞测试
│  ├─ display.test.js           # 显示工具测试
│  ├─ movement.test.js          # 移动逻辑测试
│  └─ viewModel.test.js         # 持枪参数测试
├─ .gitignore
├─ index.html                   # 页面入口
└─ package.json                 # 脚本与项目信息
```

## 分层思路
- `src/main.js` 只做启动装配，不堆业务细节。
- `src/scenes/` 放可扩展的场景模块（后续可新增 `physicsScene`, `postprocessingScene`）。
- `src/utils/` 放纯函数，便于测试。
- `docs/` 保留工程文档，适合新手快速上手。
