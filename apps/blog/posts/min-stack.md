---
title: "设计最小栈"
tags:
  - "编程题"
---

# 设计最小栈

## 题目

实现一个栈，支持入栈、出栈、读取栈顶和读取当前最小值。每项操作都应在 `O(1)` 时间内完成。读取和出栈操作的前提是栈非空。

依次压入 `6、2、2、5`，最小值为 `2`。弹出 `5` 和一个 `2` 后，最小值仍为 `2`。再弹出一个 `2`，最小值恢复为 `6`。

## 解题思路

每个栈节点保存当前值和入栈时的最小值。入栈时用新值和上一层的最小值生成新节点，出栈时移到上一层。这样弹出重复的最小值也能得到正确结果。

## Java 实现

```java
final class MinStack {
    private static final class Entry {
        final int value;
        final int minimum;
        final Entry previous;

        Entry(int value, int minimum, Entry previous) {
            this.value = value;
            this.minimum = minimum;
            this.previous = previous;
        }
    }

    private Entry top;

    void push(int value) {
        int minimum = top == null ? value : Math.min(value, top.minimum);
        top = new Entry(value, minimum, top);
    }

    void pop() {
        top = top.previous;
    }

    int top() {
        return top.value;
    }

    int getMin() {
        return top.minimum;
    }
}
```

## 复杂度

各操作的时间复杂度均为 `O(1)`，空间复杂度为 `O(n)`。
