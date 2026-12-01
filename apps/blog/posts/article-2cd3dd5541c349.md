---
title: "如何用队列实现一个栈？"
tags:
  - "编程题"
---

# 如何用队列实现一个栈？

## 解题思路


使用两个队列可以实现一个栈，一个队列用来存储栈中的元素，另一个队列用来在pop操作时暂存元素。



```java
import java.util.LinkedList;
import java.util.Queue;

public class MyStack<T> {
    private Queue<T> queue;
    private Queue<T> tempQueue;

    public MyStack() {
        queue = new LinkedList<>();
        tempQueue = new LinkedList<>();
    }

    public void push(T element) {
        queue.offer(element);
    }

    public T pop() {
        if (isEmpty()) {
            throw new RuntimeException("Stack is empty");
        }
        while (queue.size() > 1) {
            tempQueue.offer(queue.poll());
        }
        T element = queue.poll();
        Queue<T> temp = queue;
        queue = tempQueue;
        tempQueue = temp;
        return element;
    }

    public T peek() {
        if (isEmpty()) {
            throw new RuntimeException("Stack is empty");
        }
        while (queue.size() > 1) {
            tempQueue.offer(queue.poll());
        }
        T element = queue.poll();
        tempQueue.offer(element);
        Queue<T> temp = queue;
        queue = tempQueue;
        tempQueue = temp;
        return element;
    }

    public boolean isEmpty() {
        return queue.isEmpty();
    }
}

```



其中，push方法用来入栈，直接将元素加入queue队列中。



pop方法用来出栈，先将queue队列中的元素倒入tempQueue队列中，直到queue队列中只有一个元素，将其弹出即可。



`peek` 方法（也称 `top`）读取栈顶。移动其他元素后，先从原队列取出最后一个元素，再将它加入暂存队列，使栈中的元素保持原有顺序。



isEmpty方法用来判断栈是否为空，如果queue队列为空，则栈为空。



入栈和判空需要 `O(1)` 时间，出栈和读取栈顶需要 `O(n)` 时间，空间复杂度为 `O(n)`。例如依次压入 `4` 和 `9`，读取栈顶得到 `9`，两次出栈分别得到 `9` 和 `4`。示例在空栈上执行出栈或读取栈顶时会抛出异常。
