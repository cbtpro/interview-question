---
title: "互异整数的全排列"
tags:
  - "编程题"
---

# 互异整数的全排列

## 题目

给定一组互不相同的整数，列出使用所有整数且每个整数只用一次的所有排列。输出顺序不限。

例如 `[-2, 4, 7]` 有 `6` 种排列，其中 `[-2, 7, 4]` 和 `[7, 4, -2]` 是两种不同的结果。

## 解题思路

回溯时依次填充各位置，用 `used` 标记当前排列已使用的下标。填满后复制当前排列，再回退一步，尝试其他元素。由于元素互异，不同选择序列必然生成不同的排列。

## Java 实现

```java
import java.util.ArrayList;
import java.util.List;

final class Permutations {
    static List<List<Integer>> generate(int[] values) {
        List<List<Integer>> result = new ArrayList<>();
        search(values, new boolean[values.length], new ArrayList<>(), result);
        return result;
    }

    private static void search(int[] values, boolean[] used,
            List<Integer> current, List<List<Integer>> result) {
        if (current.size() == values.length) {
            result.add(new ArrayList<>(current));
            return;
        }

        for (int index = 0; index < values.length; index++) {
            if (used[index]) {
                continue;
            }
            used[index] = true;
            current.add(values[index]);
            search(values, used, current, result);
            current.remove(current.size() - 1);
            used[index] = false;
        }
    }
}
```

## 复杂度

设 `n` 为元素个数。生成并保存 `n!` 个长度为 `n` 的排列需要 `O(n × n!)` 时间。除返回结果外，额外空间为 `O(n)`。
