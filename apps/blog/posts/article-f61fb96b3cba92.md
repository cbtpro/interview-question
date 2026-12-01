---
title: "虚拟线程使用 synchronized 会被固定吗？"
tags:
  - "Java并发"
---

# 虚拟线程使用 synchronized 会被固定吗？

# 典型回答


虚拟线程可以使用 `synchronized`。在 JDK 21 至 23，如果虚拟线程在持有监视器锁时执行阻塞操作，它无法从载体线程卸载。这称为固定（pinning）。JDK 24 的 JEP 491 更改了监视器的实现，持有监视器本身不再导致这一类固定。参见 [JDK 24 发行说明](https://docs.oracle.com/en/java/javase/25/migrate/significant-changes-jdk-24.html)。



[JDK21 中的虚拟线程是怎么回事？](article-9dda5b58d33532.md)



以下是 [JEP 425](https://openjdk.org/jeps/425) 首次预览虚拟线程时对固定场景的说明：



![1710566895443-638cb427-9861-44cd-90f5-0b8a781080af.png](/media/Java%E5%B9%B6%E5%8F%91/42483247b3f188.png)



虚拟线程通常可以在阻塞等待时卸载，让载体线程继续运行其他虚拟线程。被固定的虚拟线程则会占用载体直到阻塞结束。如果固定频繁且持续较长时间，I/O 密集型应用的吞吐量可能受到影响。

在 JDK 21 至 23，优先检查持锁时执行长时间阻塞 I/O 的热路径。可以把 I/O 移到临界区外，或在确实需要持锁时考虑 `ReentrantLock`。短小的内存操作通常可以保留原有的 `synchronized`。运行 JDK 24 及以上时，可以根据是否需要可中断等待、定时获取锁等功能选择锁。

执行 `native` 方法或外部函数时仍可能固定虚拟线程。可以通过 `jdk.VirtualThreadPinned` 事件定位持续阻塞。参见 [JDK 25 虚拟线程指南](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)。
