---
title: "最接近目标值的子序列和"
tags:
  - "编程题"
---

# 最接近目标值的子序列和

## 题目

给定一个最多包含 40 个整数的数组和目标值。在可以选择零个或多个元素的前提下，求所选元素的和与目标值之间最小的绝对差。数组可以包含负数。

若数组为 `[8, -3, 12, 6]`，目标值为 `10`，可选 `8、-3、6` 得到 `11`，最小绝对差为 `1`。若目标值是 `0`，选空子序列即可得到 `0`。

## 解题思路

将数组平分，分别枚举两半的所有子集和，并将右半的和排序。固定左半的和 `sum` 后，在右半中二分查找 `goal - sum`。若恰好找到，最小绝对差为 `0`。否则检查插入位置及其前一个位置，跳过越界的位置。

## Java 实现

```java
import java.util.Arrays;

final class ClosestSubsequenceSum {
    static long minDifference(int[] nums, int goal) {
        int middle = nums.length / 2;
        long[] leftSums = subsetSums(nums, 0, middle);
        long[] rightSums = subsetSums(nums, middle, nums.length);
        Arrays.sort(rightSums);

        long best = Math.abs((long) goal);
        for (long left : leftSums) {
            long wanted = goal - left;
            int index = Arrays.binarySearch(rightSums, wanted);
            if (index >= 0) {
                return 0;
            }

            int insertionPoint = -index - 1;
            if (insertionPoint < rightSums.length) {
                best = Math.min(best, rightSums[insertionPoint] - wanted);
            }
            if (insertionPoint > 0) {
                best = Math.min(best, wanted - rightSums[insertionPoint - 1]);
            }
        }
        return best;
    }

    private static long[] subsetSums(int[] nums, int from, int to) {
        long[] sums = new long[1 << (to - from)];
        int size = 1;
        for (int i = from; i < to; i++) {
            for (int j = 0; j < size; j++) {
                sums[size + j] = sums[j] + nums[i];
            }
            size *= 2;
        }
        return sums;
    }
}
```

## 复杂度

设较大一半长度为 `k = ⌈n/2⌉`。枚举、排序与二分合计需要 `O(k × 2^k)` 时间，额外空间为 `O(2^k)`。若业务还要求返回具体元素或要求总和不得超过上限，需要额外记录选取信息并调整筛选条件。
