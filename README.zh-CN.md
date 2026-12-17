<p align="center"><img src="public/brand/logo.png" width="76" alt="DramaCanvas Logo" /></p>

# DramaCanvas

**面向 AI 影视与短剧创作的开源工具，支持剧本分镜和 3D 镜头预演。**

本开源项目认可 [LINUX DO 社区](https://linux.do/)。

[导演工具后端](backend/README.zh-CN.md) · [在线体验](https://dramacanva.com/) · [本地运行](#本地运行) · [接口说明](docs/api.md)

[English](README.md) · 简体中文 · [Français](README.fr.md) · [日本語](README.ja.md)

## 交流社区

欢迎使用微信扫描二维码，加入 **dramacanva交流群**。本二维码有效期至 **2026 年 12 月 23 日**。

<img src="docs/assets/wechat-group.png" width="360" alt="dramacanva 微信交流群二维码" />

![DramaCanvas 中文首页](docs/assets/screenshots/zh-CN/home.png)

DramaCanvas 是面向 AI 影视与短剧创作的工作台，把故事创作、分镜、无限画布和创作技能放在一起。

[导演工具后端](backend/README.zh-CN.md) 可以单独运行。用示例场景就能在本地渲染一张 3D 预演图，接入自己的模型后可以把剧本拆成分镜表。Agent 可通过 MCP 调用七个工具。前端预览使用示例数据，账号、计费和云端存储等服务可在 [dramacanva.com](https://dramacanva.com/) 体验。

## 功能

- **无限画布**：摆放文字、图片、视频和音频，连接节点，整理镜头。
- **短剧工作区**：围绕项目规划故事、角色和分镜。
- **3D 预导演台**：预览场景构图、相机取景和镜头时间线。
- **创作技能库**：浏览可复用的故事创作、分镜和视觉创作方法。
- **视频模板**：查看模板页面和生成参数表单。
- **素材库**：浏览和整理创作素材。

## 界面展示

以下是线上产品的实机截图，图中的示例素材和项目不随代码提供。

### 画布项目管理

![画布项目管理](docs/assets/screenshots/zh-CN/canvas.png)

### 3D 预导演台

![3D 预导演台](docs/assets/screenshots/zh-CN/director.png)

### 素材库

![素材库](docs/assets/screenshots/zh-CN/assets.png)

## 本地运行

### 启动导演工具

安装 Node.js 22.12+ 和 npm 后，在克隆的仓库根目录运行 `npm start`。首次启动会自动安装后端依赖。打开[实时渲染的预演图](http://127.0.0.1:4317/)，再开一个终端运行 `npm run verify`。渲染图片和修改已有分镜无需模型密钥。

也可以把仓库链接交给能执行命令的 AI，告诉它“按 [AGENTS.md](AGENTS.md) 在本机启动导演工具，完成验证后给我看第一张预演图”。接入模型和 MCP 的方法见[后端指南](backend/README.zh-CN.md)。

### 单独查看前端演示

安装 Node.js 22.12+ 和 Bun 1.3+，然后执行：

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
bun install
bun run dev
```

打开 **http://127.0.0.1:5173**，不需要账号或 API Key 即可查看前端。

构建和预览：

```bash
bun run build
bun run preview
```

构建预览地址为 **http://127.0.0.1:4173**。

## 接入后端

[接口说明](docs/api.md)介绍项目、技能、模板和生成任务的请求与响应，以及接入自己服务的位置。模型服务商的密钥应保存在服务端。

## 代码目录

```text
backend/           导演接口、Agent 工具与示例
src/pages/         页面与路由
src/components/    共享组件、画布与编辑器
src/content/       技能与文章
src/i18n/          界面翻译
src/services/api/  接口类型与请求代码
src/demo/          本地示例数据
docs/              开发文档
```

技术栈：React、TypeScript、Vite、Ant Design、Tailwind CSS、Zustand。

## 参与贡献

欢迎报告问题、改进文档和完善翻译。报告问题时，请附上页面、复现步骤和预期结果。详见 [贡献说明](CONTRIBUTING.md)。

## 许可与致谢

代码采用 [MIT 许可证](LICENSE)。部分代码沿用 Open AI Canvas 与 Infinite Canvas，作者署名保留于 [NOTICE](NOTICE)。
