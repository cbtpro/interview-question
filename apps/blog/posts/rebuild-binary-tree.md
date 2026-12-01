---
title: "根据前序和中序遍历重建二叉树"
tags:
  - "编程题"
---

# 根据前序和中序遍历重建二叉树

## 题目

给定同一棵二叉树的前序与中序遍历序列，节点值互不相同。重建树并返回根节点。两个序列为空时返回空。

前序 `[8, 4, 6, 9]` 和中序 `[4, 6, 8, 9]` 对应根节点 `8`。`4` 和 `9` 分别是它的左、右孩子，`6` 是 `4` 的右孩子。

## 解题思路

按前序创建节点，用栈记录尚未经过其中序位置的节点。如果栈顶和当前中序值不同，下一个前序节点是栈顶的左孩子。若相同，则顺着中序连续弹出匹配的节点，把下一个前序节点接到最后弹出的节点右侧。用迭代实现可以处理深度很大的单支树。

## Java 实现

```java
import java.util.ArrayDeque;
import java.util.Deque;

final class RebuildBinaryTree {
    static final class Node {
        final int value;
        Node left;
        Node right;

        Node(int value) {
            this.value = value;
        }
    }

    static Node build(int[] preorder, int[] inorder) {
        if (preorder.length == 0) {
            return null;
        }

        Node root = new Node(preorder[0]);
        Deque<Node> ancestors = new ArrayDeque<>();
        ancestors.push(root);
        int middle = 0;

        for (int i = 1; i < preorder.length; i++) {
            Node next = new Node(preorder[i]);
            Node parent = ancestors.peek();
            if (parent.value != inorder[middle]) {
                parent.left = next;
            } else {
                while (!ancestors.isEmpty()
                        && middle < inorder.length
                        && ancestors.peek().value == inorder[middle]) {
                    parent = ancestors.pop();
                    middle++;
                }
                parent.right = next;
            }
            ancestors.push(next);
        }
        return root;
    }
}
```

## 复杂度

每个节点最多入栈、出栈各一次，时间复杂度为 `O(n)`。除结果树外，栈的额外空间为 `O(h)`，`h` 为树的高度。
