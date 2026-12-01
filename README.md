# 面试笔记

使用 pnpm workspace 管理的 monorepo。VitePress 博客位于 `apps/blog`，以后可在 `apps/` 添加应用，在 `packages/` 添加共享包。

## 本地开发

使用 Node.js 20.19.0 或更高版本及 pnpm 11.9.0。在仓库根目录执行：

```sh
pnpm install
pnpm dev
```

Windows PowerShell 若拦截 `pnpm.ps1`，可用 `pnpm.cmd install` 和 `pnpm.cmd dev`。启动后打开终端输出的 Local 地址。

## 构建与预览

```sh
pnpm build
pnpm preview
```

博客的静态产物位于 `apps/blog/.vitepress/dist`。也可用 `pnpm --filter @interview-question/blog build` 单独构建博客。

## 写文章

在 `apps/blog/posts/` 新建 Markdown 文件，填写以下元数据：

```yaml
---
title: 文章标题
date: '2026-12-01'
description: 一句话介绍这篇文章。
tags: [Java基础]
---
```

文章列表会自动收录，可以按 tags 筛选。填写日期的文章会按日期倒序排列。所有文章文件直接放在 posts 目录下。
