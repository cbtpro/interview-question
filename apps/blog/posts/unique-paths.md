---
title: "网格中的不同路径"
tags:
  - "编程题"
---

# 网格中的不同路径

## 题目

在 `rows × columns` 的无障碍网格中，从左上角出发，每步只能向右或向下走一格。问到达右下角的路径总数。行数和列数均大于零，答案能用 `int` 表示。

两行四列的网格需要向下走一次、向右走三次。向下这一步可以放在四个位置，答案为 `4`。

## 解题思路

到达某个格子的路径数等于上方和左方的路径数之和。第一行每格只有一条路径。从上到下更新各行，从左到右更新当前行时，`paths[column]` 还是上方的值，`paths[column - 1]` 已经是左方的值。可以交换行列，把较短的一边作为数组长度。

## Java 实现

```java
import java.util.Arrays;

final class UniquePaths {
    static int count(int rows, int columns) {
        int width = Math.min(rows, columns);
        int height = Math.max(rows, columns);
        int[] paths = new int[width];
        Arrays.fill(paths, 1);

        for (int row = 1; row < height; row++) {
            for (int column = 1; column < width; column++) {
                paths[column] += paths[column - 1];
            }
        }
        return paths[width - 1];
    }
}
```

## 复杂度

时间复杂度为 `O(rows × columns)`，额外空间为 `O(min(rows, columns))`。
