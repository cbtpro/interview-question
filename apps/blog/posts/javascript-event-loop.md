---
title: JavaScript 事件循环
date: '2026-12-01'
description: 用一个浏览器示例分清同步代码、微任务和定时器的执行顺序。
tags:
  - "示例文章"
---

# JavaScript 事件循环

在浏览器中运行下面的代码，输出顺序是什么？

```js
console.log('A')
setTimeout(() => console.log('B'), 0)
Promise.resolve().then(() => console.log('C'))
console.log('D')
```

## 执行顺序

输出为 `A → D → C → B`。当前任务先执行同步代码，打印 A 和 D。当前任务结束后的微任务检查点执行 Promise 回调，打印 C。定时器回调在后续任务中打印 B。

## 追问

如果一个微任务再加入一个微任务，新加入的微任务也会在这次检查点执行。持续加入微任务会让后续任务等待，页面渲染也可能因此被推迟。
