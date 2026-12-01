---
title: "如何用栈实现一个队列？"
tags:
  - "编程题"
---

# 如何用栈实现一个队列？

## 解题思路


可以使用两个栈来实现一个队列，一个栈用来存储入队的元素，另一个栈用来存储出队的元素。



入队时，直接将元素压入入队栈中。出队时，如果出队栈为空，则将入队栈中的所有元素弹出并压入出队栈中，然后从出队栈中弹出元素；否则直接从出队栈中弹出元素。



这样可以保证出队栈中的元素顺序和队列中的元素顺序相同。



```java
import java.util.Stack;

public class MyQueue<T> {
    private Stack<T> stackIn;
    private Stack<T> stackOut;

    public MyQueue() {
        stackIn = new Stack<>();
        stackOut = new Stack<>();
    }

    public void enqueue(T element) {
        stackIn.push(element);
    }

    public T dequeue() {
        if (stackOut.isEmpty()) {
            while (!stackIn.isEmpty()) {
                stackOut.push(stackIn.pop());
            }
        }
        return stackOut.pop();
    }

    public boolean isEmpty() {
        return stackIn.isEmpty() && stackOut.isEmpty();
    }
}

```



其中，enqueue方法用来入队，直接将元素压入stackIn栈中。



dequeue方法用来出队，如果stackOut栈为空，则先将stackIn栈中的元素倒入stackOut栈中，再从stackOut栈中弹出元素，即为队头元素。



isEmpty方法用来判断队列是否为空，如果stackIn和stackOut都为空，则队列为空。



判空需要 `O(1)` 时间。这里的 `Stack` 底层数组可能扩容，入队均摊为 `O(1)`。单次出队最坏需要 `O(n)` 时间，但每个元素最多在两个栈之间移动一次，因此出队均摊为 `O(1)`。空间复杂度为 `O(n)`。

示例中的 `dequeue()` 在空队列上抛出 `EmptyStackException`。如果题目要求空队列返回 `-1`，例如输入只包含正整数，可以用 `queue.isEmpty() ? -1 : queue.dequeue()` 作为出队操作。
