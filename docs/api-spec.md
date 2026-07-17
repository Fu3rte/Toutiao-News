# 头条新闻（Toutiao-News）API 接口规范

---

## 1. 修订记录

| 版本 | 日期 | 修改人 | 修改内容 |
|------|------|--------|----------|
| v1.0 | 2026-07-17 | 项目组 | 初始版本，定义全局规范、数据模型、错误码体系及接口框架 |

---

## 2. 概述

### 2.1 项目背景

头条新闻（Toutiao-News）是一个全栈新闻聚合与分发平台，提供新闻浏览、搜索、点赞、收藏、用户中心等核心功能。后端基于 **Python 3.13 + FastAPI** 构建，前端采用 **React 19 + TypeScript + Vite** 技术栈，数据存储使用 **MySQL + Redis**，全文检索基于 **Meilisearch**。

本文档为前后端协作的接口契约标准，统一请求/响应格式、鉴权机制、错误处理及数据模型定义，确保多端开发与联调的高效一致。

### 2.2 目标读者

- **后端开发工程师**：依据本文档实现接口逻辑与数据校验
- **前端开发工程师**：依据本文档进行接口对接与异常处理
- **测试工程师**：依据本文档编写接口测试用例
- **产品经理**：了解系统能力边界与数据字段定义

### 2.3 名词解释

| 名词 | 说明 |
|------|------|
| **Base URL** | 所有接口的统一前缀：`http://localhost:8000/api` |
| **数据格式** | 请求与响应均为 `application/json`，字符编码 UTF-8，字段命名采用 camelCase |
| **鉴权** | 基于 JWT Bearer Token，通过 `Authorization: Bearer <access_token>` 头部传递 |
| **分页** | 采用页码分页机制：`page` 从 1 开始，`page_size` 默认 10、上限 50 |
| **错误码体系** | 分层编码：`0` 成功，`1xxxx` 参数错误，`2xxxx` 鉴权错误，`3xxxx` 业务错误，`4xxxx` 限流，`5xxxx` 服务端错误 |
| **Access Token** | 短期访问令牌，有效期 15 分钟，用于常规接口鉴权 |
| **Refresh Token** | 长期刷新令牌，有效期 7 天，存储于 Redis，用于获取新的 Access Token |

---

## 3. 接口基础规范

### 3.1 全局约定

以下为所有接口（除特别说明外）必须遵守的全局规则：

| 约定项 | 规范 |
|--------|------|
| **Base URL** | `http://localhost:8000/api` |
| **协议** | HTTPS（生产）/ HTTP（开发） |
| **请求格式** | `application/json; charset=UTF-8` |
| **响应格式** | `application/json; charset=UTF-8` |
| **字段命名** | camelCase（如 `createdAt`、`userId`） |
| **时间格式** | ISO 8601，含时区（如 `2026-07-17T10:00:00+08:00`） |
| **分页参数** | `page`（从 1 开始）、`page_size`（默认 10，最大 50） |
| **鉴权方式** | `Authorization: Bearer <access_token>` |
| **成功响应** | `{ "code": 0, "data": ..., "message": "ok" }` |
| **错误响应** | `{ "code": <business_code>, "message": "...", "detail": ... }` |
| **空值处理** | 字段为空时不返回该字段，或返回 `null`（不返回空字符串） |
| **布尔值** | 使用 `true` / `false`，不使用 0 / 1 |

### 3.2 数据格式说明

#### 请求头（Headers）

| Header | 必填 | 说明 |
|--------|------|------|
| `Content-Type` | 是 | `application/json` |
| `Authorization` | 🔒 需鉴权接口 | `Bearer <access_token>` |
| `Accept` | 否 | `application/json`（推荐） |

#### 时间字段

所有时间字段统一采用 ISO 8601 格式，包含时区信息：

```
2026-07-17T10:00:00+08:00
```

前端在展示时应根据用户时区进行本地化转换。

#### 枚举字段

| 字段 | 枚举值 | 说明 |
|------|--------|------|
| `Article.status` | `draft` / `published` / `archived` | 文章状态：草稿/已发布/已归档 |

### 3.3 鉴权流程

系统采用 **双 Token JWT 鉴权机制**，流程如下：

> 1. **登录获取 Token 对**：用户通过 `/auth/login` 接口提交凭证，服务端验证通过后返回 `access_token`（15 分钟有效期）与 `refresh_token`（7 天有效期）。
> 2. **访问受保护接口**：客户端在请求头中携带 `Authorization: Bearer <access_token>` 访问需鉴权接口。
> 3. **Token 过期处理**：当 Access Token 过期时，服务端返回 `20002 token 过期` 错误码。客户端调用 `/auth/refresh` 接口，传入 `refresh_token` 获取新的 Access Token。
> 4. **Refresh Token 失效**：当 Refresh Token 过期或被加入黑名单时，服务端返回 `20003 token 无效`，客户端需引导用户重新登录。
> 5. **主动登出**：客户端调用 `/auth/logout`，服务端将当前 Token 加入 Redis 黑名单，客户端清除本地 Token 存储。

**Token 存储建议：**

- 前端应将 Token 存储在 `localStorage` 或 `httpOnly Cookie` 中，避免 XSS 风险敏感场景使用后者
- 不建议将 Token 存储在 URL 参数或可被第三方脚本读取的全局变量中

### 3.4 分页规范

所有列表类接口统一采用页码分页，参数通过 Query String 传递。

#### 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `page` | integer | 否 | 页码，从 1 开始，默认 1 |
| `page_size` | integer | 否 | 每页条数，默认 10，最大 50 |

#### 响应结构

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      { /* 单条数据 */ }
    ],
    "pagination": {
      "page": 1,
      "page_size": 10,
      "total": 100,
      "total_pages": 10,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

| 响应字段 | 类型 | 说明 |
|----------|------|------|
| `data.list` | array | 当前页数据列表 |
| `data.pagination.page` | integer | 当前页码 |
| `data.pagination.page_size` | integer | 每页条数 |
| `data.pagination.total` | integer | 总记录数 |
| `data.pagination.total_pages` | integer | 总页数 |
| `data.pagination.has_next` | boolean | 是否有下一页 |
| `data.pagination.has_prev` | boolean | 是否有上一页 |

---

## 4. 数据模型

### 4.1 User（用户）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `id` | integer | — | 主键，自增 |
| `username` | string | 创建时必填 | 用户名，3-32 字符，仅允许字母/数字/下划线，唯一 |
| `email` | string | 创建时必填 | 邮箱地址，需符合 RFC 5322 格式，唯一 |
| `avatar` | string | 否 | 头像 URL，默认空 |
| `bio` | string | 否 | 个人简介，最多 200 字符 |
| `password_hash` | string | — | bcrypt 哈希值，**永不对外返回** |
| `created_at` | string (ISO 8601) | — | 注册时间 |

### 4.2 Article（文章）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `id` | integer | — | 主键，自增 |
| `title` | string | 是 | 文章标题，1-200 字符 |
| `summary` | string | 否 | 文章摘要，最多 500 字符 |
| `content` | string | 是 | 正文内容（支持 Markdown / HTML） |
| `cover_image` | string | 否 | 封面图 URL |
| `category` | string | 是 | 分类标识（如 `tech`、`sports`、`finance`） |
| `author_id` | integer | 是 | 作者 ID，关联 `User.id` |
| `published_at` | string (ISO 8601) | 否 | 发布时间（草稿为空） |
| `view_count` | integer | — | 浏览量，默认 0 |
| `like_count` | integer | — | 点赞数，默认 0 |
| `collect_count` | integer | — | 收藏数，默认 0 |
| `status` | string | 是 | 状态枚举：`draft` / `published` / `archived` |

### 4.3 Like（点赞）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `user_id` | integer | — | 用户 ID，关联 `User.id` |
| `article_id` | integer | — | 文章 ID，关联 `Article.id` |
| `created_at` | string (ISO 8601) | — | 点赞时间 |

> 联合唯一约束：`(user_id, article_id)`，同一用户对同一文章仅允许点赞一次。

### 4.4 Collect（收藏记录）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `id` | integer | — | 主键，自增 |
| `user_id` | integer | — | 用户 ID，关联 `User.id` |
| `article_id` | integer | — | 文章 ID，关联 `Article.id` |
| `folder_id` | integer | 否 | 收藏夹 ID，关联 `CollectFolder.id`，默认空（未分类） |
| `created_at` | string (ISO 8601) | — | 收藏时间 |

> 联合唯一约束：`(user_id, article_id)`，同一用户对同一文章仅允许收藏一次。

### 4.5 CollectFolder（收藏夹）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `id` | integer | — | 主键，自增 |
| `user_id` | integer | — | 用户 ID，关联 `User.id` |
| `name` | string | 是 | 收藏夹名称，1-50 字符 |
| `created_at` | string (ISO 8601) | — | 创建时间 |

> 同一用户下 `name` 不可重名；不同用户的收藏夹名称可重复。

---

## 5. 接口清单

### Auth 模块

#### POST /auth/register
- **描述**：用户注册
- **鉴权**：🌐 公开
- **请求体**：
```json
{ "username": "string (3-20字符)", "email": "string", "password": "string (8-32字符)" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "id": 1024,
    "username": "科技小王子",
    "email": "keji@example.com",
    "avatar": "https://p3-sign.byteimg.com/avatar/default~tplv-image.jpeg",
    "bio": "",
    "created_at": "2026-07-17T10:23:45Z"
  },
  "message": "ok"
}
```
- **错误码**：10001, 10002, 30004, 30005, 40001

#### POST /auth/login
- **描述**：用户登录，获取访问令牌
- **鉴权**：🌐 公开
- **请求体**：
```json
{ "username": "科技小王子", "password": "MySecure@123" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMDI0IiwiZXhwIjoxNzUyNzUwODI1fQ.X7kZp3mN2vLqRw8TgY5jKbU1aSdCeF0oHtMnQqW4rEo",
    "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4gdjI6IDEwMjQ6IDE3NTI4MzY0MjU",
    "token_type": "bearer"
  },
  "message": "ok"
}
```
- **错误码**：10001, 10002, 30001, 30006, 40001

#### POST /auth/refresh
- **描述**：使用刷新令牌获取新的访问令牌
- **鉴权**：🌐 公开（依赖 refresh_token）
- **请求体**：
```json
{ "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4gdjI6IDEwMjQ6IDE3NTI4MzY0MjU" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMDI0IiwiZXhwIjoxNzUyNzUxMTI1fQ.kR9mN3pLwQx2VbT8sYjHdAeC6fUoGn1WrZ4tMvEiSbM",
    "token_type": "bearer"
  },
  "message": "ok"
}
```
- **错误码**：10001, 20002, 20003

#### POST /auth/logout
- **描述**：用户登出，将 refresh_token 加入黑名单
- **鉴权**：🔒 auth required
- **请求体**：
```json
{ "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4gdjI6IDEwMjQ6IDE3NTI4MzY0MjU" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": null,
  "message": "ok"
}
```
- **错误码**：20001, 20003

#### POST /auth/password/forgot
- **描述**：发送密码重置邮件，无论邮箱是否存在都返回成功（防止枚举）
- **鉴权**：🌐 公开
- **请求体**：
```json
{ "email": "keji@example.com" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": null,
  "message": "ok"
}
```
- **错误码**：10001, 10002, 40001

#### POST /auth/password/reset
- **描述**：通过重置令牌设置新密码
- **鉴权**：🌐 公开（依赖 token）
- **请求体**：
```json
{ "token": "reset_abc123def456", "new_password": "NewSecure@456" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": null,
  "message": "ok"
}
```
- **错误码**：10001, 10002, 20003

---

### User 模块

ALL endpoints below are 🔒 auth-required, operate on the CURRENT user (no user_id in path).

#### GET /users
- **描述**：获取当前用户个人资料
- **鉴权**：🔒 auth required
- **请求体**：无
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "id": 1024,
    "username": "科技小王子",
    "email": "keji@example.com",
    "avatar": "https://p3-sign.byteimg.com/avatar/user_1024~tplv-image.jpeg",
    "bio": "关注AI与前沿技术，每天分享干货",
    "created_at": "2026-07-17T10:23:45Z"
  },
  "message": "ok"
}
```
- **错误码**：20001, 20002, 20003

#### PATCH /users
- **描述**：更新当前用户个人资料（部分更新）
- **鉴权**：🔒 auth required
- **请求体**：
```json
{ "avatar": "https://p3-sign.byteimg.com/avatar/user_1024_v2~tplv-image.jpeg", "bio": "十年互联网从业者 | 科技博主 | 每日深度分析" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "id": 1024,
    "username": "科技小王子",
    "email": "keji@example.com",
    "avatar": "https://p3-sign.byteimg.com/avatar/user_1024_v2~tplv-image.jpeg",
    "bio": "十年互联网从业者 | 科技博主 | 每日深度分析",
    "created_at": "2026-07-17T10:23:45Z"
  },
  "message": "ok"
}
```
- **错误码**：10002, 20001, 20002, 20003

#### GET /users/collections
- **描述**：获取当前用户收藏的文章列表（分页）
- **鉴权**：🔒 auth required
- **请求体**：无
- **查询参数**：`page` (默认 1), `page_size` (默认 10, 最大 50), `folder_id?` (按收藏夹筛选)
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": 8801,
        "title": "苹果发布 M5 芯片：性能提升40%，AI 算力翻倍",
        "summary": "苹果在秋季发布会上正式推出 M5 芯片，采用台积电 3nm+ 制程，神经网络引擎升级至下一代架构...",
        "cover_image": "https://p3-sign.byteimg.com/tos-cn-i-image/apple-m5-cover~tplv-image.jpeg",
        "category": "科技",
        "author_id": 305,
        "published_at": "2026-07-16T08:30:00Z",
        "view_count": 128450,
        "like_count": 5623,
        "collect_count": 2180,
        "status": "published"
      },
      {
        "id": 8756,
        "title": "国产大模型落地加速：三家厂商同日发布行业解决方案",
        "summary": "国内三家头部 AI 企业于同日面向金融、医疗、教育行业推出垂直大模型产品...",
        "cover_image": "https://p3-sign.byteimg.com/tos-cn-i-image/llm-solution~tplv-image.jpeg",
        "category": "科技",
        "author_id": 278,
        "published_at": "2026-07-15T14:12:00Z",
        "view_count": 89320,
        "like_count": 3215,
        "collect_count": 1567,
        "status": "published"
      }
    ],
    "total": 47,
    "page": 1,
    "page_size": 10
  },
  "message": "ok"
}
```
- **错误码**：10003, 20001, 20002, 20003

#### GET /users/collections/folders
- **描述**：获取当前用户的收藏夹列表
- **鉴权**：🔒 auth required
- **请求体**：无
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": 12,
        "user_id": 1024,
        "name": "深度好文",
        "created_at": "2026-07-10T15:30:00Z"
      },
      {
        "id": 18,
        "user_id": 1024,
        "name": "AI前沿",
        "created_at": "2026-07-12T09:15:00Z"
      },
      {
        "id": 23,
        "user_id": 1024,
        "name": "待读清单",
        "created_at": "2026-07-15T22:00:00Z"
      }
    ]
  },
  "message": "ok"
}
```
- **错误码**：20001, 20002, 20003

#### POST /users/collections/folders
- **描述**：创建新收藏夹
- **鉴权**：🔒 auth required
- **请求体**：
```json
{ "name": "深度好文" }
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "id": 12,
    "user_id": 1024,
    "name": "深度好文",
    "created_at": "2026-07-17T11:05:33Z"
  },
  "message": "ok"
}
```
- **错误码**：10001, 10002, 10003, 20001, 20002, 20003

#### GET /users/history
- **描述**：获取当前用户浏览历史（后端在查看文章详情时记录，分页）
- **鉴权**：🔒 auth required
- **请求体**：无
- **查询参数**：`page` (默认 1), `page_size` (默认 10, 最大 50)
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": 8825,
        "title": "2026年上半年新能源汽车销量报告：比亚迪继续领跑",
        "summary": "乘联会发布上半年新能源销量数据，比亚迪以 162 万辆继续位居榜首...",
        "cover_image": "https://p3-sign.byteimg.com/tos-cn-i-image/ev-sales-h1~tplv-image.jpeg",
        "category": "汽车",
        "author_id": 412,
        "published_at": "2026-07-17T07:00:00Z",
        "view_count": 56780,
        "like_count": 1890,
        "collect_count": 723,
        "status": "published"
      },
      {
        "id": 8801,
        "title": "苹果发布 M5 芯片：性能提升40%，AI 算力翻倍",
        "summary": "苹果在秋季发布会上正式推出 M5 芯片，采用台积电 3nm+ 制程...",
        "cover_image": "https://p3-sign.byteimg.com/tos-cn-i-image/apple-m5-cover~tplv-image.jpeg",
        "category": "科技",
        "author_id": 305,
        "published_at": "2026-07-16T08:30:00Z",
        "view_count": 128450,
        "like_count": 5623,
        "collect_count": 2180,
        "status": "published"
      }
    ],
    "total": 236,
    "page": 1,
    "page_size": 10
  },
  "message": "ok"
}
```
- **错误码**：10003, 20001, 20002, 20003

#### DELETE /users/history
- **描述**：清空当前用户全部浏览历史
- **鉴权**：🔒 auth required
- **请求体**：无
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": null,
  "message": "ok"
}
```
- **错误码**：20001, 20002, 20003

#### GET /users/likes
- **描述**：获取当前用户点赞过的文章列表（分页）
- **鉴权**：🔒 auth required
- **请求体**：无
- **查询参数**：`page` (默认 1), `page_size` (默认 10, 最大 50)
- **成功响应** `200`：
```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": 8812,
        "title": "成都大运会开幕式：数字烟花与川蜀文化惊艳亮相",
        "summary": "第31届世界大学生夏季运动会在成都盛大开幕，数字烟花技术替代传统烟火...",
        "cover_image": "https://p3-sign.byteimg.com/tos-cn-i-image/chengdu-universiade~tplv-image.jpeg",
        "category": "体育",
        "author_id": 189,
        "published_at": "2026-07-16T20:00:00Z",
        "view_count": 234560,
        "like_count": 12450,
        "collect_count": 3890,
        "status": "published"
      },
      {
        "id": 8778,
        "title": "多地发布高温红色预警，气象局提醒注意防暑降温",
        "summary": "中央气象台发布高温红色预警，北京、河北、河南等地最高气温可达 40℃ 以上...",
        "cover_image": "https://p3-sign.byteimg.com/tos-cn-i-image/heatwave-2026~tplv-image.jpeg",
        "category": "社会",
        "author_id": 56,
        "published_at": "2026-07-15T16:45:00Z",
        "view_count": 456780,
        "like_count": 8920,
        "collect_count": 1256,
        "status": "published"
      }
    ],
    "total": 83,
    "page": 1,
    "page_size": 10
  },
  "message": "ok"
}
```
- **错误码**：10003, 20001, 20002, 20003

### News 模块

#### GET /news
- **描述**：文章列表
- **鉴权**：🌐 公开
- **查询参数**：
  - category?: string (分类筛选, 如 "热点"/"科技"/"体育")
  - sort?: string (排序: latest/hot, default: latest)
  - q?: string (搜索关键词, 可选)
  - page?: integer (default 1)
  - page_size?: integer (default 10, max 50)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "items": [
      {
        "id": "a1b2c3d4e5f6",
        "title": "人工智能最新突破：大模型推理能力再创新高",
        "summary": "研究团队发布全新一代大语言模型，在推理与多模态方面取得重大进展。",
        "cover_image": "https://img.example.com/covers/ai-breakthrough.jpg",
        "category": "科技",
        "author_id": "u7g8h9i0",
        "published_at": "2026-07-17T08:30:00Z",
        "view_count": 12845,
        "like_count": 968,
        "collect_count": 412,
        "status": "published",
        "author": {
          "id": "u7g8h9i0",
          "username": "科技观察家",
          "avatar": "https://img.example.com/avatars/u7g8h9i0.jpg"
        }
      },
      {
        "id": "f6e5d4c3b2a1",
        "title": "世界杯决赛前瞻：两大豪门巅峰对决",
        "summary": "本届世界杯决赛即将打响，两队阵容完整，战术博弈看点十足。",
        "cover_image": "https://img.example.com/covers/worldcup-final.jpg",
        "category": "体育",
        "author_id": "u1a2b3c4",
        "published_at": "2026-07-16T20:15:00Z",
        "view_count": 56320,
        "like_count": 3201,
        "collect_count": 1089,
        "status": "published",
        "author": {
          "id": "u1a2b3c4",
          "username": "体育评论员老张",
          "avatar": "https://img.example.com/avatars/u1a2b3c4.jpg"
        }
      }
    ],
    "total": 100,
    "page": 1,
    "page_size": 10
  }
}
```
- **错误码**：10002, 10003

#### GET /news/{id}
- **描述**：文章详情 (若携带 Authorization 头部则写入浏览历史)
- **鉴权**：🌐 公开 (鉴权可选, 携带时记录浏览历史)
- **路径参数**：
  - id: string (文章唯一标识)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": "a1b2c3d4e5f6",
    "title": "人工智能最新突破：大模型推理能力再创新高",
    "summary": "研究团队发布全新一代大语言模型，在推理与多模态方面取得重大进展。",
    "content": "今日，某知名人工智能研究团队正式发布了其最新一代大语言模型。该模型在数学推理、代码生成以及多模态理解等多个基准测试中均刷新了历史纪录……",
    "cover_image": "https://img.example.com/covers/ai-breakthrough.jpg",
    "category": "科技",
    "author_id": "u7g8h9i0",
    "published_at": "2026-07-17T08:30:00Z",
    "view_count": 12846,
    "like_count": 968,
    "collect_count": 412,
    "status": "published",
    "author": {
      "id": "u7g8h9i0",
      "username": "科技观察家",
      "avatar": "https://img.example.com/avatars/u7g8h9i0.jpg"
    }
  }
}
```
- **错误码**：30002

#### POST /news
- **描述**：发布文章
- **鉴权**：🔒 需登录
- **请求体**：
```json
{
  "title": "string (1-200字)",
  "summary": "string (1-500字)",
  "content": "string (正文)",
  "cover_image": "string (可选)",
  "category": "string"
}
```
- **成功响应** `201`：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": "z9y8x7w6v5u4",
    "title": "量子计算迎来新里程碑：百比特芯片实现稳定运行",
    "summary": "国内团队成功研制出百比特量子芯片，在保真度与相干时间上达到国际领先水平。",
    "content": "近日，某大学量子计算研究中心宣布……",
    "cover_image": "https://img.example.com/covers/quantum-chip.jpg",
    "category": "科技",
    "author_id": "u7g8h9i0",
    "published_at": "2026-07-17T10:00:00Z",
    "view_count": 0,
    "like_count": 0,
    "collect_count": 0,
    "status": "published"
  }
}
```
- **错误码**：10001, 10002, 10003, 20001

#### PATCH /news/{id}
- **描述**：更新文章 (局部更新)
- **鉴权**：🔒 需登录且为文章作者
- **路径参数**：
  - id: string (文章唯一标识)
- **请求体** (所有字段可选)：
```json
{
  "title": "string (1-200字)",
  "summary": "string (1-500字)",
  "content": "string",
  "cover_image": "string",
  "category": "string"
}
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": "a1b2c3d4e5f6",
    "title": "人工智能最新突破：大模型推理能力再创新高 (更新版)",
    "summary": "研究团队发布全新一代大语言模型，在推理与多模态方面取得重大进展。",
    "content": "今日，某知名人工智能研究团队正式发布了其最新一代大语言模型……",
    "cover_image": "https://img.example.com/covers/ai-breakthrough-v2.jpg",
    "category": "科技",
    "author_id": "u7g8h9i0",
    "published_at": "2026-07-17T08:30:00Z",
    "view_count": 12846,
    "like_count": 968,
    "collect_count": 412,
    "status": "published"
  }
}
```
- **错误码**：10002, 10003, 20001, 20004, 30002

#### DELETE /news/{id}
- **描述**：删除文章
- **鉴权**：🔒 需登录且为文章作者
- **路径参数**：
  - id: string (文章唯一标识)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": { "deleted": true, "id": "a1b2c3d4e5f6" }
}
```
- **错误码**：20001, 20004, 30002

---

### Interaction 模块

> 本模块所有接口均需登录鉴权 (🔒)

#### POST /news/{id}/like
- **描述**：点赞文章 (幂等 — 重复调用仍为已点赞状态, 不返回错误)
- **鉴权**：🔒 需登录
- **路径参数**：
  - id: string (文章唯一标识)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": { "liked": true, "like_count": 969 }
}
```
- **错误码**：20001, 30002

#### DELETE /news/{id}/like
- **描述**：取消点赞
- **鉴权**：🔒 需登录
- **路径参数**：
  - id: string (文章唯一标识)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": { "liked": false, "like_count": 968 }
}
```
- **错误码**：20001, 30002, 30008

#### POST /news/{id}/collect
- **描述**：收藏文章 (不传 folder_id 则存入默认收藏夹)
- **鉴权**：🔒 需登录
- **路径参数**：
  - id: string (文章唯一标识)
- **请求体**：
```json
{
  "folder_id": "string (可选, 目标收藏夹 ID)"
}
```
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": { "collected": true, "collect_count": 413, "folder_id": "default" }
}
```
- **错误码**：20001, 30002

#### DELETE /news/{id}/collect
- **描述**：取消收藏
- **鉴权**：🔒 需登录
- **路径参数**：
  - id: string (文章唯一标识)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": { "collected": false, "collect_count": 412 }
}
```
- **错误码**：20001, 30002, 30008

#### GET /news/{id}/status
- **描述**：获取当前用户对文章的互动状态
- **鉴权**：🔒 需登录
- **路径参数**：
  - id: string (文章唯一标识)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": { "liked": true, "collected": false }
}
```
- **错误码**：20001, 30002

---

### Search 模块

#### GET /search/articles
- **描述**：全文搜索 (基于 Meilisearch)
- **鉴权**：🌐 公开
- **查询参数**：
  - q: string (必填, 搜索关键词)
  - category?: string (分类筛选)
  - page?: integer (default 1)
  - page_size?: integer (default 10, max 50)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "items": [
      {
        "id": "a1b2c3d4e5f6",
        "title": "人工智能最新突破：大模型推理能力再创新高",
        "summary": "研究团队发布全新一代大语言模型，在推理与多模态方面取得重大进展。",
        "cover_image": "https://img.example.com/covers/ai-breakthrough.jpg",
        "category": "科技",
        "published_at": "2026-07-17T08:30:00Z",
        "author": {
          "id": "u7g8h9i0",
          "username": "科技观察家",
          "avatar": "https://img.example.com/avatars/u7g8h9i0.jpg"
        }
      },
      {
        "id": "m3n4o5p6q7r8",
        "title": "人工智能伦理委员会发布新版本治理指南",
        "summary": "针对生成式 AI 的数据安全与版权问题提出新的监管建议。",
        "cover_image": "https://img.example.com/covers/ai-ethics.jpg",
        "category": "科技",
        "published_at": "2026-07-15T14:00:00Z",
        "author": {
          "id": "u9w0x1y2",
          "username": "AI前沿",
          "avatar": "https://img.example.com/avatars/u9w0x1y2.jpg"
        }
      }
    ],
    "total": 42,
    "page": 1,
    "page_size": 10,
    "processing_time_ms": 8
  }
}
```
- **错误码**：10001, 10003, 40001, 50003

#### GET /search/suggest
- **描述**：搜索建议 / 自动补全
- **鉴权**：🌐 公开
- **查询参数**：
  - q: string (必填, 搜索前缀)
- **成功响应** `200`：
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "suggestions": [
      "人工智能最新突破",
      "人工智能伦理指南",
      "人工智能大会2026",
      "人工智能医疗应用"
    ]
  }
}
```
- **错误码**：10001, 40001, 50003


---

## 6. 错误码规范

### 6.1 错误码体系

| 错误码分类 | 范围 | 说明 |
|------------|------|------|
| 成功 | `0` | 请求处理成功 |
| 参数错误 | `1xxxx` | 请求参数缺失、格式非法或超出允许范围 |
| 鉴权错误 | `2xxxx` | 未登录、Token 过期、Token 无效或权限不足 |
| 业务逻辑 | `3xxxx` | 资源不存在、状态冲突、重复操作等 |
| 限流 | `4xxxx` | 请求频率超出配额限制 |
| 服务端错误 | `5xxxx` | 内部异常、依赖服务故障 |

### 6.2 完整错误码表

| 错误码 | 说明 | 触发场景 | 前端处理建议 |
|--------|------|----------|--------------|
| `0` | 成功 | 请求正常处理 | 正常展示返回数据 |
| `10001` | 缺少必填字段 | 请求体或 Query 中缺少 required 字段 | 检查表单是否完整填写，提示用户 |
| `10002` | 字段格式非法 | 字段值不符合格式要求（如邮箱、手机号） | 高亮对应输入框，展示具体格式提示 |
| `10003` | 参数超出范围 | 数值/长度超出允许范围（如 `page_size > 50`） | 修正分页参数，提示有效范围 |
| `20001` | 未登录 | 未提供 Token 或 Token 为空 | 跳转登录页，保留回跳地址 |
| `20002` | Token 已过期 | Access Token 超过 15 分钟有效期 | 调用 `/auth/refresh` 刷新 Token，成功后重试原请求 |
| `20003` | Token 无效 | Token 签名错误 / 已被拉黑 / Refresh Token 过期 | 清除本地 Token，跳转登录页 |
| `20004` | 无权限 | 操作了不属于自己的资源（如修改他人文章） | 展示"无权限"提示，引导返回 |
| `30001` | 用户不存在 | 查询的用户 ID 或用户名不存在 | 展示"用户不存在"页面或提示 |
| `30002` | 文章不存在 | 查询的文章 ID 不存在或已被删除 | 展示 404 页面或"内容已下架"提示 |
| `30004` | 用户名已被注册 | 注册时 `username` 已存在 | 提示用户更换用户名 |
| `30005` | 邮箱已被注册 | 注册时 `email` 已存在 | 提示用户更换邮箱或引导至登录 |
| `30006` | 密码错误 | 登录时密码校验失败 | 提示"账号或密码错误"，不暴露具体字段 |
| `30007` | 已点赞 | 重复点赞同一文章 | 前端做幂等处理，切换为已点赞态 |
| `30008` | 未收藏 | 取消收藏时该文章并未被收藏 | 前端做幂等处理，保持未收藏态 |
| `40001` | 请求过于频繁 | 触发限流阈值 | 展示"操作过快，请稍候"提示，合理延迟重试 |
| `50001` | 服务器内部错误 | 未预期的服务异常 | 展示通用错误页，可引导用户反馈 |
| `50002` | 数据库错误 | 数据库连接或执行异常 | 展示"服务繁忙，请稍后重试"，记录日志 |
| `50003` | 搜索引擎错误 | Meilisearch 服务不可用或查询失败 | 降级为数据库模糊搜索或展示提示 |

### 6.3 错误响应示例

```json
{
  "code": 10001,
  "message": "缺少必填字段: email",
  "detail": {
    "field": "email",
    "reason": "required"
  }
}
```

```json
{
  "code": 30002,
  "message": "文章不存在",
  "detail": {
    "article_id": 99999
  }
}
```

---

## 7. 安全规范

### 7.1 传输安全

- **生产环境强制 HTTPS**：所有接口在部署至生产环境时必须通过 TLS 1.2+ 加密传输
- **HSTS 头部**：生产环境响应应包含 `Strict-Transport-Security` 头部，防止降级攻击
- **开发环境**：本地联调允许使用 HTTP，但需配置好生产环境的 HTTPS 反向代理（Nginx / CDN）

### 7.2 密码安全

- **存储方式**：用户密码使用 **bcrypt** 算法进行加盐哈希，成本因子（cost factor）≥ 12
- **传输要求**：登录/注册接口密码字段建议客户端先进行 RSA 或 SHA-256 预哈希，再以密文传输
- **响应隔离**：**任何情况下**不得在响应体中返回 `password_hash` 字段
- **强度要求**：注册密码最少 8 位，需包含字母与数字，前端做强度提示

### 7.3 Token 管理

| Token 类型 | 有效期 | 存储位置 | 失效策略 |
|------------|--------|----------|----------|
| Access Token | 15 分钟 | 前端内存 / localStorage / Cookie | 过期自动失效 |
| Refresh Token | 7 天 | Redis（HttpOnly Cookie 携带更佳） | 使用后轮换 + 黑名单 |

- **Token 轮换（Refresh Rotation）**：每次刷新获取新 Token 时，旧 Refresh Token 立即加入黑名单，防止重放攻击
- **黑名单机制**：登出或 Token 泄露时，将 Token 的唯一标识（jti）存入 Redis，设置 TTL 等于 Token 剩余有效期
- **单点登录控制**：可选支持"踢出其他设备"功能，通过 `user_id` 维度使旧 Refresh Token 失效

### 7.4 权限控制

- **所有权校验**：所有修改、删除、查询私密资源的接口必须校验当前登录用户是否为资源所有者
- **文章操作**：文章的编辑、删除、上下线仅允许作者本人操作，否则返回 `20004 无权限`
- **收藏与点赞**：用户仅能操作自己的收藏与点赞记录
- **越权防护**：接口层不允许信任前端传递的 `user_id`，必须从 Token 中解析当前用户身份

### 7.5 限流策略

| 接口分组 | 限流阈值 | 说明 |
|----------|----------|------|
| 用户认证（登录/注册） | 5 次 / 分钟 / IP | 防止暴力破解与批量注册 |
| 用户认证（刷新 Token） | 10 次 / 分钟 / 用户 | 防止刷新接口滥用 |
| 文章列表与详情 | 100 次 / 分钟 / 用户 | 正常浏览容忍度较高 |
| 搜索接口 | 30 次 / 分钟 / 用户 | 搜索计算成本较高 |
| 点赞 / 收藏 | 20 次 / 分钟 / 用户 | 防止刷量行为 |
| 通用兜底 | 200 次 / 分钟 / IP | 全局防爬与 DDoS 基础防护 |

> 超限统一返回 `40001` 错误码，响应头携带 `Retry-After` 告知下次可请求的等待秒数。

---

## 8. 附录

### 8.1 环境地址

| 环境 | Base URL | 用途 | 备注 |
|------|----------|------|------|
| 开发环境（dev） | `http://localhost:8000/api` | 本地开发与前后端联调 | 热重载可用 |
| 预发环境（staging） | `https://staging-api.toutiao-news.example.com` | 上线前集成测试 | 数据为生产镜像快照 |
| 生产环境（prod） | `https://api.toutiao-news.example.com` | 线上正式服务 | 强制执行 HTTPS 与限流 |

### 8.2 搜索说明

系统采用 **Meilisearch** 作为全文搜索引擎：

- **索引同步**：文章发布 / 更新 / 删除时，通过异步任务队列同步至 Meilisearch 索引
- **搜索字段**：`title`、`summary`、`content`、`category`
- **权重分配**：`title` > `summary` > `content`（title 命中排名更靠前）
- **容错降级**：Meilisearch 不可用时，前端展示降级提示，后端自动 fallback 至 MySQL `LIKE` 模糊查询
- **搜索延迟**：近实时索引（通常 < 1 秒），写入后立即可查

### 8.3 Mock 策略

前后端并行开发阶段推荐以下 Mock 方案：

| Mock 方式 | 适用场景 | 工具建议 |
|-----------|----------|----------|
| 前端本地 Mock | 接口未就绪时快速验证 UI | MSW（Mock Service Worker）、Vite 插件 Mock |
| Swagger / OpenAPI | 接口文档即契约，自动生成 Mock 数据 | FastAPI 原生 `/docs` 导出 OpenAPI JSON |
| 接口级 Mock Server | 需要模拟异常与边界场景 | JSON Server、ApiPost |

> Mock 数据应符合本文档定义的数据模型与字段约束，避免联调时字段不一致。

### 8.4 版本策略

本项目**不采用 URL 路径前缀进行版本管理**，接口统一使用 `/api/` 前缀，不做 `/v1/`、`/v2/` 划分。

- **兼容性原则**：
  - **兼容变更**（新增字段、新增可选参数、放宽校验）直接发布，无需特殊处理
  - **不兼容变更**（删除/重命名字段、修改字段类型、修改鉴权方式）须通过新增独立接口路径实现，旧接口保留至少 30 天过渡期
- **变更通知**：接口变更由后端在废弃接口响应头增加 `Deprecation: true` 与 `Sunset` 日期，前端据此排查迁移
- **文档版本记录**：见 §1 修订记录，文档本身的变更通过修订记录追踪，与接口 URL 解耦
