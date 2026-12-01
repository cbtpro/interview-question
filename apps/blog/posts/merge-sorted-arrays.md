---
title: "原地合并两个有序数组"
tags:
  - "编程题"
---

# 原地合并两个有序数组

## 题目

数组 `target` 长度为 `m + source.length`，前 `m` 个元素已按非递减顺序排列，剩余位置留给合并结果。把同样有序的 `source` 合并到 `target`，结果仍按非递减顺序排列。允许重复值，也允许任意一个输入序列为空。

`target = [-2, 4, 4, 0, 0]`、`m = 3`、`source = [0, 4]`，合并得到 `[-2, 0, 4, 4, 4]`。有效元素由 `m` 确定。

## 解题思路

分别从两个有效序列的末尾取数，每次把较大的值放入 `target` 的最右侧空位。从后向前写可以保护 `target` 中未处理的元素。若 `source` 已用完，`target` 中剩余的前缀已经在正确的位置。

## Java 实现

```java
final class MergeSortedArrays {
    static void merge(int[] target, int m, int[] source) {
        int left = m - 1;
        int right = source.length - 1;
        int write = target.length - 1;

        while (right >= 0) {
            if (left >= 0 && target[left] > source[right]) {
                target[write--] = target[left--];
            } else {
                target[write--] = source[right--];
            }
        }
    }
}
```

## 复杂度

两个输入序列长度分别为 `m` 和 `n`，时间复杂度为 `O(m + n)`，额外空间为 `O(1)`。
