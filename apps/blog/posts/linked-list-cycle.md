---
title: "判断单链表是否有环"
tags:
  - "编程题"
---

# 判断单链表是否有环

## 题目

给定单链表的头节点，判断沿 `next` 连续访问时能否再次到达同一个节点。比较的是节点身份。

若 `9 → 4 → 7` 中节点 `7` 指回节点 `4`，返回 `true`。对于三个不同节点组成的 `9 → 4 → 4 → null`，返回 `false`。

## 解题思路

慢指针每轮走一步，快指针每轮走两步。无环时，快指针最终指向空节点，或因已经到达最后一个节点而停止。有环时，两者进入环后，快指针每轮相对慢指针前进一步，最终会在环上相遇。

## Java 实现

```java
final class LinkedListCycle {
    static final class Node {
        final int value;
        Node next;

        Node(int value) {
            this.value = value;
        }
    }

    static boolean hasCycle(Node head) {
        Node slow = head;
        Node fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }
}
```

## 复杂度

设可达节点总数为 `n`，时间复杂度为 `O(n)`，额外空间为 `O(1)`。
