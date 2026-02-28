# Three.js 新手初始化项目

这是一个适合 Three.js 初学者的最小可运行工程，目标是：
- 在浏览器快速看到 3D 场景渲染
- 具备清晰的目录结构，便于后续扩展
- 包含基础文档和示例代码

## 功能包含
- Three.js 场景初始化
- 本地 vendored Three.js（无需 CDN）
- 透视相机、网格、坐标轴、光照与地板
- 第一人称手枪视角模型（程序化构建）
- 第一人称移动（WASD / 鼠标视角 / 重力 / 地板碰撞）
- 窗口尺寸自适应与 FPS 持枪呼吸抖动
- 基础测试（`node:test`）

## 快速开始

```bash
npm run dev
```

浏览器访问：
- `http://127.0.0.1:5173`

## 可用脚本

```bash
npm run dev    # 启动本地服务
npm run check  # JS 语法检查
npm test       # 运行测试
```

## 文档
- [环境搭建](./docs/ENVIRONMENT_SETUP.md)
- [项目结构](./docs/PROJECT_STRUCTURE.md)
- [Vite 升级](./docs/VITE_MIGRATION.md)

## 下一步建议（可选）
- 增加 `src/scenes/materialDemo.js`：学习材质与贴图
- 增加 `src/scenes/modelLoader.js`：学习 glTF 模型加载
- 接入 `Vite + npm three`：提升工程化能力与构建效率
