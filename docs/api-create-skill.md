# AI Skill 在线创建器 — 后端接口契约

> 页面：`agent-web/src/components/User/createSkill.vue`（三级「渐进式暴露」结构：L1 元数据 / L2 核心指令 / L3 参考资料）
> 当前页面只调用 **一个** 接口：`POST /api/create-skill`，后端负责把 Skill 数据写入文件。

---

## 1. 通用约定

| 项 | 值 |
|---|---|
| 基础地址 | `http://localhost:8080` |
| 鉴权方式 | Header `Authorization: <token>`（前端从 `localStorage.token` 读取，经 axios 发送） |
| 内容类型 | `application/json` |
| 统一响应体 | `{ "code": 200, "data": ..., "message": "..." }`，**`code === 200` 表示成功** |

前端判断逻辑：

- `res.data.code === 200` → 成功，展示 `res.data.message`
- `code !== 200` → 失败，展示 `res.data.message`（无则「创建失败，请稍后重试」）
- 请求异常（网络/HTTP 层） → 展示「网络请求失败：...」

---

## 2. 创建 Skill

### `POST /api/create-skill`

#### 请求体示例

```json
{
  "name": "code-reviewer",
  "description": "自动审查代码",
  "core_instructions": "# 技能说明\n当用户请求进行代码审查时...",
  "references": [ { "filename": "guide.md", "content": "..." } ],
  "assets":     [ { "filename": "logo.png", "content": "..." } ],
  "scripts":    [ { "filename": "check.py", "content": "def check(code):\n    ..." } ]
}
```

#### 字段说明

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `name` | string | ✅ | 技能名称，**用作目录名**。前端限制：必填、最长 60、不允许字符 `/ \ : * ? " < > \|`。后端必须再次校验并防路径穿越 |
| `description` | string | ✅ | 简短描述（元数据，常驻系统提示词） |
| `core_instructions` | string | ✅ | SKILL.md 正文内容（写入 `SKILL.md`） |
| `references` | array | ⬜ | `references/` 目录下的文件 |
| `assets` | array | ⬜ | `assets/` 目录下的文件 |
| `scripts` | array | ⬜ | `scripts/` 目录下的文件 |

#### 文件项结构（三个分组相同）

```json
{
  "filename": "check.py",
  "content": "..."
}
```

- `filename`：文件名（含后缀），前端会先 `trim()`
- `content`：文件内容原文

**content 语义（按分组不同）**

| 分组 | 手动输入 | 上传 |
|---|---|---|
| `references` | wangeditor 富文本 **HTML 字符串** | 文件原文（FileReader 读为文本） |
| `assets` | wangeditor 富文本 **HTML 字符串** | 文件原文 |
| `scripts` | CodeMirror 代码编辑器的 **纯文本代码** | 文件原文 |

#### 前端数据清洗规则（后端建议保持一致，但不依赖）

- 文件行 `filename.trim()` 与 `content` 都为空 → 该行被过滤，不发送
- `filename` 会先 `trim()`
- 三个数组都可能为空数组

#### 成功响应

```json
{
  "code": 200,
  "data": { "path": "skills/code-reviewer" },
  "message": "Skill 创建成功"
}
```

> 前端成功后会自行渲染目录树，`data.path` 仅作展示/校验用；`message` 直接展示给用户。

#### 失败响应（业务失败返回非 200 code + message）

```json
{
  "code": 400,
  "data": null,
  "message": "技能名称不能为空"
}
```

---

## 3. 后端应生成的目录结构

```
skills/{name}/
  ├── SKILL.md                ← core_instructions
  ├── references/
  │     └── guide.md          ← references[].content
  ├── assets/
  │     └── logo.png          ← assets[].content
  └── scripts/
        └── check.py          ← scripts[].content
```

---

## 4. 后端必须做的安全校验（重点）

1. **`name` 合法性**：禁止 `/ \ : * ? " < > |`（与前端一致），否则会破坏目录结构
2. **`filename` 路径穿越防护**：每个 `filename` 必须禁止 `..`、`/`、`\` 等路径分隔符，只允许普通文件名（校验 `filename.equals(new File(filename).getName())` 或正则白名单）
3. **写入路径兜底**：确保所有文件都落在 `skills/{name}/` 之下（`Paths.get(base, name).normalize()` 后仍以 base 开头）
4. **鉴权**：校验 `Authorization` 头；若需记录归属用户，可从 token 解析 `userId`（当前请求体**未携带 userId**）

---

## 5. 建议补充的接口（页面当前未调用，可选）

```
GET    /api/skills                 # 列出当前用户的技能
GET    /api/skill/{name}           # 获取单个技能详情（含 SKILL.md / references / assets / scripts 内容）
DELETE /api/skill/{name}           # 删除技能
PUT    /api/skill/{name}           # 更新技能（复用 create-skill 的请求体）
```

---

## 6. Spring Boot 参考实现（简版）

```java
@RestController
@RequestMapping("/api")
public class SkillController {

    private static final Pattern ILLEGAL = Pattern.compile("[\\\\/:*?\"<>|]");
    private static final Path ROOT = Paths.get("skills");

    @PostMapping("/create-skill")
    public ResponseEntity<Map<String, Object>> createSkill(@RequestBody SkillRequest req) {
        // 1. 鉴权（从 Authorization 解析 userId）
        // 2. 校验
        if (req.getName() == null || req.getName().isBlank()) return fail(400, "技能名称不能为空");
        if (ILLEGAL.matcher(req.getName()).find()) return fail(400, "名称不能包含 / \\ : * ? \" < > | 等非法字符");
        if (req.getDescription() == null || req.getDescription().isBlank()) return fail(400, "请输入技能描述");
        if (req.getCoreInstructions() == null || req.getCoreInstructions().isBlank()) return fail(400, "请输入 SKILL.md 正文内容");

        // 3. 写文件
        Path dir = ROOT.resolve(req.getName()).normalize();
        if (!dir.startsWith(ROOT)) return fail(400, "非法的技能名称");
        Files.createDirectories(dir);
        Files.writeString(dir.resolve("SKILL.md"), req.getCoreInstructions());
        writeFiles(dir.resolve("references"), req.getReferences());
        writeFiles(dir.resolve("assets"), req.getAssets());
        writeFiles(dir.resolve("scripts"), req.getScripts());

        // 4. 返回
        return ok(Map.of("path", "skills/" + req.getName()));
    }

    private void writeFiles(Path parent, List<FileItem> items) throws IOException {
        if (items == null) return;
        Files.createDirectories(parent);
        for (FileItem it : items) {
            String name = it.getFilename().trim();
            if (name.isEmpty() || name.contains("/") || name.contains("\\") || name.contains("..")) continue;
            Files.writeString(parent.resolve(name), it.getContent());
        }
    }

    // ok()/fail() 组装 {code, data, message}
}
```

对应的 DTO：

```java
class SkillRequest {
    String name;
    String description;
    String core_instructions;
    List<FileItem> references;
    List<FileItem> assets;
    List<FileItem> scripts;
}

class FileItem {
    String filename;
    String content;
}
```

---

## 7. 前端实现速查（对齐用）

- 前端调用：`axios.post('http://localhost:8080/api/create-skill', body, { headers: { authorization: localStorage.getItem('token') } })`
- `buildPayload()`：三个文件数组会过滤「文件名与内容都为空」的行，文件名 `trim()` 后随内容原样发送
- 校验规则（前端，后端应保持一致）：`name` 必填且不含 `/ \ : * ? " < > |`；`description` 必填；`core_instructions` 必填
- 请求体字段名使用 **snake_case**：`core_instructions`、`references`、`assets`、`scripts`
