---
title: 二分查找的边界
date: '2026-12-01'
description: 用左闭右开区间找到排序数组中第一个大于等于目标值的位置。
tags:
  - "示例文章"
---

# 二分查找的边界

给定一个按非递减顺序排列的数组，找到第一个大于等于目标值的位置。如果不存在，返回数组长度。

## 左闭右开区间

```js
function lowerBound(values, target) {
  let left = 0
  let right = values.length

  while (left < right) {
    const middle = left + Math.floor((right - left) / 2)
    if (values[middle] < target) {
      left = middle + 1
    } else {
      right = middle
    }
  }

  return left
}
```

当中间值小于目标时，下界必定在它右侧。否则，中间位置可能就是下界，因此将右边界收缩到该位置。循环在两个边界相遇时结束。

## 边界用例

- `lowerBound([], 3)` 返回 `0`。
- `lowerBound([1, 3, 3, 5], 3)` 返回 `1`。
- `lowerBound([1, 3, 5], 6)` 返回 `3`。

## 复杂度

时间复杂度为 `O(log n)`，额外空间为 `O(1)`。
