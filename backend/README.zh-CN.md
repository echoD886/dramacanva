# DramaCanvas 导演工具

[English](README.md) · [示例场景](examples/scene.json) · [Agent 示例](examples/plan.json)

用一份场景文件摆放人物和道具，指定机位，导出一张 3D 预演图。接入语言模型后，还能把剧本拆成带景别、时长和对白的分镜表。

![用示例场景渲染的地铁站台双人镜头](examples/platform.png)

## 交给 AI 部署

可以让能操作终端的 AI 按[部署说明](../AGENTS.md)运行。仓库根目录和 `backend/` 目录都支持 `npm start`，首次启动会自动安装依赖。打开 [http://127.0.0.1:4317/](http://127.0.0.1:4317/) 可查看实时渲染的 PNG。在另一个终端执行 `npm run verify` 可验证渲染、分镜修改和 MCP，无需调用模型。

## 在本地试拍第一个镜头

安装 Node.js 22.12 或更高版本，在仓库根目录执行以下命令。预演用 CPU 渲染，无需账号、模型密钥或浏览器。

```sh
cd backend
npm ci
node src/agent.js scene_preview examples/scene.json > preview.png
```

打开 `preview.png` 就能看到上图。复制一份场景文件，把相机的垂直视场角 `fov` 从 32 改为 22，再渲染一次，看看取景范围有什么变化。每次输出一张 960 × 540 的静态 PNG。

场景包含标题、相机和最多 48 个物体。相机用 `position` 和 `target` 指定机位和朝向。坐标按 X、Y、Z 排列，Y 轴向上。每个物体需要唯一的 `id`、类型 `kind`、底部中心坐标 `position` 和十六进制颜色 `color`。可选的 `yaw` 表示水平旋转角度，`size` 指定三个方向的缩放比例。支持人物、长椅、桌子、方块和球体。

## 从剧本生成分镜表

使用支持 JSON 对象输出的 Chat Completions 兼容服务。下面假设你的本地模型服务已经在 1234 端口运行。请换成实际地址和模型名称。如果服务需要认证，在环境变量中设置 `DIRECTOR_API_KEY`。剧本会发给你配置的模型服务，可能产生费用。

```sh
export DIRECTOR_BASE_URL="http://127.0.0.1:1234/v1"
export DIRECTOR_MODEL="your-model-id"
node src/agent.js storyboard_generate examples/script.txt 4 > shots.json
node src/agent.js storyboard_read shots.json
```

命令中的 4 表示生成四个镜头，可选 1 到 24。第二条命令在本地检查分镜表并合计时长。分镜表用于规划镜头，3D 场景中的角色位置和机位由你指定。

### 只修改指定镜头

把[示例分镜表](examples/board.json)作为 `board` 传给 `storyboard_edit`。例如传入 `"shots":[2],"field":"durationSeconds","values":[5],"reason":"留足看清车票的时间"`，即可将第二个镜头改为 5 秒，其他镜头和字段保持原样。镜号从 1 开始。

## 让 Agent 调用工具

```sh
node src/agent.js plan examples/plan.json > preview.png
```

示例按顺序创建场景、加入人物、渲染画面。一次最多执行 16 步，只输出最后一步的结果。编辑和预演步骤可以直接接收上一步的场景，分镜读取步骤也可以接收上一步的分镜表。

要用自然语言操作，在支持 MCP 的客户端里添加下面的 stdio 服务，把路径换成本机的绝对路径。由客户端决定调用哪些工具。如果需要生成分镜，再给 MCP 服务配置模型环境变量。

```json
{
  "mcpServers": {
    "dramacanva": {
      "command": "node",
      "args": ["/absolute/path/to/dramacanva/backend/src/mcp.js"]
    }
  }
}
```

可以对客户端说：“在原点放一条蓝色长椅，相机放在 [0, 1.5, 4]，朝向 [0, 1, 0]，视场角 35 度。请渲染一张预演图。”

## 本地 HTTP 服务

在 `backend/` 下执行 `npm start`，再开一个终端进入同一目录运行以下命令。

```sh
curl -fsS http://127.0.0.1:4317/health
curl -fsS -H 'Content-Type: application/json' --data-binary @examples/plan.json http://127.0.0.1:4317/v1/plan -o preview.png
```

服务只监听本机地址，默认端口为 4317，接受不带浏览器 Origin 头的 JSON 请求。请在本机使用。每次请求都需要传入场景或剧本，服务不保存项目。仓库原有的前端预览继续使用示例数据。

| POST 接口 | 输入 | 输出 |
| --- | --- | --- |
| `/v1/scene_preset` | `{"location":"office"}`，也支持 `living`、`bedroom` 和 `subwayPlatform` | 世界引擎的简化静态布景 |
| `/v1/scene_create` | [场景对象](examples/scene.json) | 校验后的场景 |
| `/v1/scene_edit` | `scene` 和可选的 `camera`、`put`（按 ID 新增或替换完整物体）、`remove`（ID 列表） | 更新后的场景 |
| `/v1/scene_preview` | `scene` | PNG 图片 |
| `/v1/storyboard_generate` | `{"script":"电话响了。","count":1}` | 分镜表 |
| `/v1/storyboard_edit` | `board`、`shots`、`field`、`values` 和 `reason` | 修改后的分镜表 |
| `/v1/storyboard_read` | 分镜表 | 附总时长的分镜表 |
| `/v1/plan` | [工具调用列表](examples/plan.json) | 最后一步的结果 |

运行 `npm test` 可验证场景编辑、渲染、工具调用、HTTP 和 MCP。模型接口测试使用本地模拟服务。

[MIT 许可证](../LICENSE)
