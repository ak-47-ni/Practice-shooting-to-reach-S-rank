# 联网后升级为 Vite + npm three（推荐）

当你本机网络可访问 npm registry 时，可按下面步骤升级到标准工程化方案。

## 1. 安装依赖

```bash
npm install three
npm install -D vite
```

## 2. 修改 `package.json`
将脚本替换为：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "node --test",
    "check": "node --check src/main.js && node --check src/scenes/basicScene.js"
  }
}
```

## 3. 修改 `index.html`
删除 `importmap`，仅保留：

```html
<script type="module" src="./src/main.js"></script>
```

## 4. 修改源码导入
`src/scenes/basicScene.js` 里保留以下导入即可：

```js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
```

## 5. 启动

```bash
npm run dev
```

这样你就完成了从“离线初始化模板”到“标准 Vite Three.js 工程”的迁移。
