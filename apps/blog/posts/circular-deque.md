---
title: "设计循环双端队列"
tags:
  - "编程题"
---

# 设计循环双端队列

## 题目

实现容量为 `k` 的双端队列，`k > 0`。队列存储非负整数。队首和队尾都支持插入、删除和读取。满时插入失败，空时删除失败，读取空队列返回 `-1`。

容量为 `2` 时，依次从队尾放入 `10`、从队首放入 `20`。此时插入任何元素都会失败。删去队尾后，可重新在队尾插入 `30`，队列从首到尾为 `20、30`。

## 解题思路

使用固定大小的数组、队首下标 `head` 和元素数量 `size`。队尾元素在 `(head + size - 1) % k`，从尾部插入时写入 `(head + size) % k`。用 `size` 区分空与满。

## Java 实现

```java
final class CircularDeque {
    private final int[] values;
    private int head;
    private int size;

    CircularDeque(int capacity) {
        values = new int[capacity];
    }

    boolean insertFront(int value) {
        if (isFull()) {
            return false;
        }
        head = head == 0 ? values.length - 1 : head - 1;
        values[head] = value;
        size++;
        return true;
    }

    boolean insertLast(int value) {
        if (isFull()) {
            return false;
        }
        values[(int) (((long) head + size) % values.length)] = value;
        size++;
        return true;
    }

    boolean deleteFront() {
        if (isEmpty()) {
            return false;
        }
        head = (head + 1) % values.length;
        size--;
        return true;
    }

    boolean deleteLast() {
        if (isEmpty()) {
            return false;
        }
        size--;
        return true;
    }

    int getFront() {
        return isEmpty() ? -1 : values[head];
    }

    int getRear() {
        return isEmpty() ? -1 : values[(int) (((long) head + size - 1) % values.length)];
    }

    boolean isEmpty() {
        return size == 0;
    }

    boolean isFull() {
        return size == values.length;
    }
}
```

## 复杂度

初始化数组需要 `O(k)` 空间和时间。初始化后，每次操作的时间复杂度均为 `O(1)`。
