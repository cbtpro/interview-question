# 面试笔记

使用 pnpm workspace 管理的 monorepo。VitePress 博客位于 `apps/blog`，以后可在 `apps/` 添加应用，在 `packages/` 添加共享包。

## 本地开发

使用 Node.js 20.19.0 或更高版本及 pnpm 11.9.0。在仓库根目录执行：

```sh
pnpm install
pnpm dev
```

Windows PowerShell 若拦截 `pnpm.ps1`，可用 `pnpm.cmd install` 和 `pnpm.cmd dev`。启动后打开终端输出的 Local 地址。

## 阅读与学习

首页「学习路径」提供 Java、算法和数据存储三条路线。在路线文章底部可跳到上一步或下一步。打开文章后会自动记录阅读位置，下次可在首页点「继续阅读」，也可在文章顶部选择「从上次位置继续」。标记完成后，路线会更新已读篇数。

点「开始学习」时，可以直接进入文章，也可创建学习计划。勾选「将学习任务加入日历」后，文章会按选定的日期和节奏排入日历。日历支持手动添加、勾选和删除待办。

阅读位置、计划和待办保存在当前浏览器的站点数据中。使用同一浏览器和访问地址可继续上次的进度。

## 构建与预览

```sh
pnpm build
pnpm preview
```

博客的静态产物位于 `apps/blog/.vitepress/dist`。也可用 `pnpm --filter @interview-question/blog build` 单独构建博客。

构建会在 `pagefind/` 生成站内搜索索引，部署时随静态产物一并发布。浏览器在输入关键词后按需读取索引分片。开发模式会在首次搜索时生成内存索引，修改文章后会更新。

## 部署到 GitHub Pages

首次部署时，在仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。将工作流推送到 `main` 后，每次推送都会自动构建并发布博客。也可以在 **Actions → Deploy blog to GitHub Pages → Run workflow** 中选择 `main` 手动发布。

默认站点地址为 [cbtpro.github.io/interview-question/](https://cbtpro.github.io/interview-question/)。工作流使用 Pages 提供的路径构建，实际发布地址可在部署任务的 `github-pages` 环境中查看。

## 写文章

在 `apps/blog/posts/` 下直接新建 Markdown 文件。文件名使用能说明文章主题的英文小写单词，以短横线分隔，例如 `binary-search.md`、`mysql-binlog-formats.md`。同一主题有多篇文章时，在文件名中写明各自讨论的场景或侧重点。`index.md` 用于文章列表页。

在文件开头填写以下元数据：

```yaml
---
title: 文章标题
date: '2026-12-01'
description: 一句话介绍这篇文章。
tags: [Java基础]
---
```

文章列表会自动收录，可以按 tags 筛选。填写日期的文章会按日期倒序排列。所有文章文件直接放在 posts 目录下。
