# 当前设备环境搭建指南（Three.js）

## 1. 已检测到的本机环境
- Node.js: `v24.8.0`
- npm: `11.6.0`
- 项目目录: `/Users/ljs/threeejsProject`

## 2. 最低环境要求
- Node.js `>=18`
- 现代浏览器（Chrome / Edge / Safari / Firefox 任意较新版本）

## 3. 启动项目
在项目根目录执行：

```bash
npm run dev
```

默认访问地址：
- `http://127.0.0.1:5173`

## 4. 验证命令
```bash
npm run check
npm test
```

## 5. 网络受限说明
当前项目已内置本地 `Three.js` 模块文件（`src/vendor/`）：
- 你无需先安装 npm 三方依赖即可跑起来。
- 启动后渲染不依赖外网 CDN。

若后续网络恢复，可升级为 `Vite + npm three` 的标准工程流。
