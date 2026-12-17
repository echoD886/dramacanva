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

在浏览器里输入剧本、编辑分镜，再到世界引擎里摆放人物和道具，导出静态预演图。也可以让 Agent 通过 [12 个 MCP 工具](backend/README.zh-CN.md)读写项目、修改镜头。账号、云端存储和图片、视频生成等功能需使用[在线版](https://dramacanva.com/)。

## 功能

- **无限画布**：摆放文字、图片、视频和音频，连接节点，整理镜头。
- **短剧工作区**：围绕项目规划故事、角色和分镜。
- **AI 分镜**：接入自己的模型，把剧本拆成镜头，逐镜修改画面描述、台词和时长。
- **世界引擎（3D 预演）**：预览场景构图、相机取景和镜头时间线。
- **Agent**：[接入 MCP](backend/README.zh-CN.md#让-agent-调用工具) 后，可以让 AI 只改一处，比如“把第二镜延长到 5 秒，其他镜头不动”。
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

### 在浏览器里试拍三个镜头

安装好 Node.js（22.12 或更高版本）和 npm，运行以下命令。

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
npm start
```

首次启动会联网安装依赖并构建网页，缺少 Bun 时会通过 npm 获取。另开一个终端执行 `npm run verify` 检查服务。

1. 打开[三镜头示例](http://127.0.0.1:4317/canvas?directorProject=sample)，修改镜头描述、台词或时长。每次打开示例都会新建副本。
2. 也可以在分镜节点输入自己的剧本，点击「生成分镜」。默认按空行拆分，每段一镜，最多 24 镜。按[后端指南](backend/README.zh-CN.md)配置模型并重启后，同一个按钮会把剧本发送给该模型。
3. 点镜号旁的菜单，选「生成预演」，在世界引擎中调整布景和机位。回到[项目列表](http://127.0.0.1:4317/canvas)可再次打开或导出 ZIP。草稿保存在当前浏览器里，换设备前请先导出。

《末班车》里，先是站台上两个人的全景，接着是说话人的近景，最后是行李箱的特写。解压导出的 ZIP，打开 `storyboard.html` 就能查看或打印带图的分镜表。

也可以把仓库链接交给能执行命令的 AI，告诉它“按 [AGENTS.md](AGENTS.md) 在本机启动项目，运行验证，把可编辑示例和项目列表链接发给我”。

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
