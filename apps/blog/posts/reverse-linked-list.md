---
title: "反转单链表"
tags:
  - "编程题"
---

# 反转单链表

## 题目

给定无环单链表的头节点，原地反转各节点的连接，返回新的头节点。空链表返回空。

链表 `8 → 3 → 6` 反转后为 `6 → 3 → 8`。只有一个节点时直接返回该节点。

## 解题思路

从头到尾访问节点。改写当前节点的 `next` 之前，先保存原来的后继。每步完成后，`previous` 指向已反转前缀的头，`current` 指向尚未处理的部分。

## Java 实现

```java
final class ReverseLinkedList {
    static final class Node {
        final int value;
        Node next;

        Node(int value) {
            this.value = value;
        }
    }

    static Node reverse(Node head) {
        Node previous = null;
        Node current = head;
        while (current != null) {
            Node next = current.next;
            current.next = previous;
            previous = current;
            current = next;
        }
        return previous;
    }
}
```

## 复杂度

访问每个节点一次，时间复杂度为 `O(n)`，额外空间为 `O(1)`。
