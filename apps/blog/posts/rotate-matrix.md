---
title: "顺时针原地旋转矩阵"
tags:
  - "编程题"
---

# 顺时针原地旋转矩阵

## 题目

给定一个 `n × n` 方阵，把它顺时针旋转 90 度，直接修改原矩阵。

矩阵 `[[8, 3], [5, 2]]` 旋转后得到 `[[5, 8], [2, 3]]`。

## 解题思路

先沿主对角线转置，只交换对角线上方的元素和对应的下方元素。再逐行反转。原来的下标 `(row, column)` 转置后变为 `(column, row)`，行内反转后变为 `(column, n - 1 - row)`，正是顺时针旋转 90 度后的坐标。

## Java 实现

```java
final class RotateMatrix {
    static void rotate(int[][] matrix) {
        int size = matrix.length;
        for (int row = 0; row < size; row++) {
            for (int column = row + 1; column < size; column++) {
                int value = matrix[row][column];
                matrix[row][column] = matrix[column][row];
                matrix[column][row] = value;
            }
        }

        for (int[] row : matrix) {
            for (int left = 0, right = size - 1; left < right; left++, right--) {
                int value = row[left];
                row[left] = row[right];
                row[right] = value;
            }
        }
    }
}
```

## 复杂度

转置和逐行反转各需要 `O(n²)` 时间，额外空间为 `O(1)`。
