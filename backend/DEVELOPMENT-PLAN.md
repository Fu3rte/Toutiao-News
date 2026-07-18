# 后端开发渐进计划

> 理念：**先横切打地基，再纵切通模块**。每阶段结束必须能跑通验证，不堆积未完成代码。

## 项目结构（目标形态）

```
backend/
├── app/
│   ├── main.py                    FastAPI app + router 注册
│   ├── core/                      基础设施（不随模块变）
│   │   ├── config.py              Settings (pydantic-settings)
│   │   ├── database.py            async engine / AsyncSession / Base
│   │   ├── security.py            JWT 签发验证、密码哈希、get_current_user
│   │   └── dependencies.py        DB session 依赖注入
│   ├── models/                    SQLAlchemy ORM 模型
│   ├── schemas/                   Pydantic 请求/响应模型
│   ├── services/                  业务逻辑层
│   └── routers/                   路由层
├── alembic/                       数据库迁移
├── tests/
└── pyproject.toml
```

## 基础设施常量

| 项 | 值 |
|---|---|
| Base URL | `http://localhost:8000/api` |
| Access Token | JWT, 15 分钟 |
| Refresh Token | JWT, 7 天, 存 Redis, 支持黑名单登出 |
| 分页 | `page`(从1) + `page_size`(默认10, 最大50) |
| 响应 | `{ code: 0, data, message }` / `{ code, message, detail }` |

---

## 阶段 1：横向地基（不写任何业务接口）

**目标**：FastAPI 启动成功，访问 `/docs` 能看到空的 Swagger UI。

1. `core/config.py` — Settings 类，读取 `SECRET_KEY`, `DATABASE_URL`, `REDIS_URL`
2. `core/database.py` — async engine + `AsyncSessionLocal` + `Base = declarative_base()`
3. `core/security.py` — `create_access_token`, `verify_token`, `hash_password`, `verify_password`
4. `core/dependencies.py` — `get_db()` 异步生成器注入 session
5. `main.py` — `app = FastAPI()`, 包含 lifespan 事件（启动建表 / 关闭 dispose）
6. 环境变量 `.env` 占位文件

**验证**：

```bash
uvicorn app.main:app --reload
# 浏览器打开 http://localhost:8000/docs
```

---

## 阶段 2：纵切 Auth 模块（第一个端到端打通）

**目标**：注册、登录、刷新、登出全链路通。

### 2.1 层内实现顺序

```
schemas/auth.py → services/auth.py → routers/auth.py → 注册到 main.py
```

### 2.2 任务清单

- [ ] **models/user.py**: `id, username, email, password_hash, avatar, bio, created_at`
- [ ] **schemas/auth.py**: `RegisterRequest`, `LoginRequest`, `TokenResponse`, `RefreshTokenRequest`
- [ ] **schemas/user.py**: `UserResponse`（**绝不含 password_hash**）
- [ ] **services/auth.py**: `register`, `login`, `refresh`, `logout`
- [ ] **routers/auth.py**: 6 个端点挂 `/api/auth`
- [ ] **security**: `get_current_user` 依赖（Refresh 黑名单查 Redis）

### 2.3 验证

```bash
curl -X POST /api/auth/register -d '{"username":"test","email":"t@t.com","password":"12345678"}'
curl -X POST /api/auth/login    -d '{"username":"test","password":"12345678"}'
curl -X POST /api/auth/refresh  -d '{"refresh_token":"<上一步拿到的>"}'
curl -X POST /api/auth/logout   -H "Authorization: Bearer <access_token>"
```

---

## 阶段 3：纵切 User 模块

**目标**：个人信息、收藏、浏览历史、点赞列表。

- [ ] **schemas**: `UpdateProfileRequest`, `PaginationParams`, `CollectFolderResponse`
- [ ] **models**: `collect`, `collect_folder`, `like`, `history`
- [ ] **services/user.py**: `get_profile`, `update_profile`, `list_collections`, `list_folders`, `create_folder`, `list_history`, `clear_history`, `list_likes`
- [ ] **routers/users.py**: 8 个端点挂 `/api`，全部需要 `get_current_user`
- [ ] 收藏夹关系、浏览历史写入时机（News 详情接口触发，此处先留注释占位）

**验证**：登录拿 token → 调 `/api` 获取个人信息 → 修改 bio → 查看收藏/历史/点赞空列表。

---

## 阶段 4：纵切 News 模块

**目标**：文章 CRUD + 浏览历史触发。

- [ ] **models/article.py**: 所有字段, `status` 枚举 (draft/published/archived)
- [ ] **schemas/article.py**: `CreateArticleRequest`, `UpdateArticleRequest`, `ArticleResponse`（嵌套 author）, `ArticleListResponse`
- [ ] **services/news.py**: `list_articles`（category/sort/search/分页）, `get_article`（**触发写浏览历史**）, `create_article`, `update_article`, `delete_article`
- [ ] **routers/news.py**: 5 个端点
- [ ] 搜索参数 `q` 走独立 Search 模块（阶段 6），此处 `q` 暂用 SQL LIKE

**验证**：发布文章 → 列表按 category/sort 分页查 → 详情页 `/api/news/{id}` 返回完整内容和作者 → 编辑/删除自己文章 → 尝试删他人文章应返回 20004。

---

## 阶段 5：纵切 Interaction 模块

**目标**：点赞/取消、收藏/取消、状态查询。

- [ ] **schemas/interaction.py**: `CollectRequest`, `InteractionStatusResponse`
- [ ] **services/interaction.py**: `like`, `unlike`, `collect`, `uncollect`, `get_status`
- [ ] **routers**: 挂在 `/api/news/{id}/...`
- [ ] 幂等：重复点赞不报错；取消未收藏的也不报错

**验证**：点赞 → 查状态 liked=true → 取消点赞 → liked=false；收藏夹 ID 可选。

---

## 阶段 6：横切 Search 模块

**目标**：接入 Meilisearch，提供全文搜索和建议。

- [ ] 在 `core/` 初始化 Meilisearch 客户端
- [ ] **services/search.py**: `index_article`（News 发布/编辑时同步写索引）, `search`, `suggest`
- [ ] **routers/search.py**: 2 个端点
- [ ] Article 的 create/update 事件触发索引更新（service 层耦合）

**验证**：发布含特定关键词文章 → `/api/search/articles?q=关键词` 能搜到 → `/api/search/suggest?q=前缀` 返回建议。

---

## 阶段 7：收尾工程化

- [ ] **Alembic** 初始化迁移替代 `Base.metadata.create_all`
- [ ] **异常处理**：全局 exception_handler 把 Python 异常映射到错误码
- [ ] **CORS**：允许前端 dev server 来源
- [ ] **中间件**：请求日志、响应时间
- [ ] **tests/**：pytest + httpx，每个模块至少覆盖 happy path + 关键错误码

---

## 开发顺序一览

```
阶段1（横切）
  └─ config / database / security / dependencies / main.py
阶段2（纵切）Auth        ← 第一个打通
阶段3（纵切）User        ← 需 Auth 的 get_current_user
阶段4（纵切）News        ← 独立模块，浏览历史写入依赖 User 的 history 表
阶段5（纵切）Interaction ← 依赖 News 和 User
阶段6（纵切）Search      ← 需回改 News service 加索引触发
阶段7（横切）工程化收尾
```

> 每个阶段结束后 `git commit` 一次，分支命名 `phase/1-foundation`、`phase/2-auth`...
