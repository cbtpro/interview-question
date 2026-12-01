---
title: "给定一个二叉搜索树，请找出其中第k小的元素"
tags:
  - "编程题"
---

# 找出二叉搜索树的第 k 小元素

## 题目

给定一棵二叉搜索树及从 `1` 开始计数的 `k`，返回其中第 `k` 小的节点值。若 `k` 小于 `1` 或超过节点数，抛出 `IllegalArgumentException`。

例如根节点是 `4`，左右子节点分别是 `2` 和 `7`。当 `k = 2` 时，返回 `4`。

## 解题思路

二叉搜索树的中序遍历按值递增访问节点。用栈保存尚未访问的祖先，每弹出一个节点，就访问该节点并将剩余名次减一。减到零时立即返回，因此无需继续扫描右侧节点。

## Java 实现

```java
import java.util.ArrayDeque;
import java.util.Deque;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }
}

public class Solution {
    public int kthSmallest(TreeNode root, int k) {
        if (k <= 0) {
            throw new IllegalArgumentException("k must be positive");
        }

        Deque<TreeNode> ancestors = new ArrayDeque<>();
        TreeNode current = root;
        int remaining = k;

        while (current != null || !ancestors.isEmpty()) {
            while (current != null) {
                ancestors.push(current);
                current = current.left;
            }
            current = ancestors.pop();
            if (--remaining == 0) {
                return current.val;
            }
            current = current.right;
        }

        throw new IllegalArgumentException("k exceeds the number of nodes");
    }
}
```

## 复杂度

对有效的 `k`，最多访问 `k` 个节点，并保留至多一条高度为 `h` 的祖先路径。时间复杂度为 `O(h + k)`，额外空间为 `O(h)`。
