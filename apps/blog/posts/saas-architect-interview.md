---
title: "工作7年，SaaS公司，架构师，技术负责人"
tags:
  - "面经实战"
---

# 工作7年，SaaS公司，架构师，技术负责人

# ****面试者背景


人脸识别SaaS公司、7年工作经验，云平台核心业务开发，架构师，负责了项目0到1搭建



:::warning
支持1w并发是怎么做的？redis缓存、分库分表、future

如果让你支持10w并发，还能做哪些事情？消息队列解耦、打批处理、集群部署、

缓存用在什么场景？预热。用户的数据变了怎么感知？

一个租户特别大，热点问题怎么解决？缓存的热点问题怎么办？热key拆分、二级缓存。

近端缓存是什么？相比于本地缓存和分布式缓存有什么优缺点？一致性问题如何解决？

缓存和数据库的一致性该如何解决？更新数据库、删除缓存、延迟双删？为什么删除缓存而不是更新缓存？除了延迟双删，还有其他保证一致性方案吗？监听Bin log处理

如何实现一个本地缓存呢？map、guava，LRU是什么？LFU如何实现的？为啥要做缓存淘汰？

Redis相比memcached优势？

Redis的线程模型是怎样的？多路复用如何实现的？redis所有模块都是单线程的吗？为啥6.0要引入多线程？哪个模块是单线程的？多线程有什么缺点？

解决过OOM问题，介绍下过程。如何发现的？dump，如何解决的？

堆内存大小多大？8G，垃圾回收器用的是哪个？为什么不用CMS？CMS能降低STW？

G1 有哪些特点？garbage first，REGION是什么？STW时长如何预测？小内存为啥不适合用G1呢？

FullGC的触发条件是什么？老年代满了、空间分配担保失败、

什么是空间分配担保？

Dubbo一次服务调用过程是怎样的？

如果让你实现一个dubbo，会考虑用那些技术解决哪些问题？

Zk的选主过程是怎么样的？zk脑裂的问题？

Zk可以用来做什么？用在哪些场景中？注册中心、分布式锁、分布式ID、master选举

Seata框架用了干什么？分布式事务有哪些方案？TCC详细介绍下。Commit的时候失败了怎么办？

架构设计的时候，首先考虑的三个要素是什么？可扩展性、高内聚低耦合、可用性

:::

# 题目解析


:::color4
支持1w并发是怎么做的？redis缓存、分库分表、future

如果让你支持10w并发，还能做哪些事情？消息队列解耦、打批处理、集群部署、

:::



因为简历中他提到负责的业务支持了1W的并发， 所以面试的时候会重点关注，如何抗高并发。



接口性能优化方案：[服务端接口性能优化有哪些方案？](server-api-performance-optimization.md)

高并发思路：[如何设计一个能够支持高并发的系统？](high-concurrency-system-design.md)



:::color4
缓存用在什么场景？预热。用户的数据变了怎么感知？

一个租户特别大，热点问题怎么解决？缓存的热点问题怎么办？热key拆分、二级缓存。

近端缓存是什么？相比于本地缓存和分布式缓存有什么优缺点？一致性问题如何解决？

缓存和数据库的一致性该如何解决？更新数据库、删除缓存、延迟双删？为什么删除缓存而不是更新缓存？除了延迟双删，还有其他保证一致性方案吗？监听Bin log处理

如何实现一个本地缓存呢？map、guava，LRU是什么？LFU如何实现的？为啥要做缓存淘汰？

:::



热点问题：[什么是热Key问题，如何解决热key问题](redis-hot-key-mitigation.md)

缓存一致性问题：[如何解决Redis和数据库的一致性问题？](redis-database-consistency-strategies.md)

本地缓存：[如何实现本地缓存？](local-cache-design.md)

LRU:[你知道哪些缓存失效算法？](cache-eviction-algorithms.md)

LRU实现：[实现 LRU 缓存，支持 get 和 put](lru-cache.md)





:::color4
Redis相比memcached优势？

Redis的线程模型是怎样的？多路复用如何实现的？redis所有模块都是单线程的吗？为啥6.0要引入多线程？哪个模块是单线程的？多线程有什么缺点？

:::



Redis&Memcached:[Redis 与 Memcached 有什么区别？](redis-vs-memcached.md)

Redis线程模型：[为什么Redis设计成单线程也能这么快？](redis-single-threaded-performance.md)

Redis多线程：[为什么Redis 6.0引入了多线程？](redis-6-multithreaded-io.md)



:::color4
解决过OOM问题，介绍下过程。如何发现的？dump，如何解决的？

:::



OOM问题排查：[OOM问题排查过程](diagnosing-production-out-of-memory-errors.md)



:::color4
堆内存大小多大？8G，垃圾回收器用的是哪个？为什么不用CMS？CMS能降低STW？

G1 有哪些特点？garbage first，REGION是什么？STW时长如何预测？小内存为啥不适合用G1呢？

FullGC的触发条件是什么？老年代满了、空间分配担保失败、

什么是空间分配担保？

:::



垃圾回收器区别：[新生代和老年代的垃圾回收器有何区别？](young-vs-old-generation-collectors.md)

G1：[为什么G1从JDK 9之后成为默认的垃圾回收器？](g1-default-collector-in-jdk-9.md)

FullGC触发条件&分配担保：[YoungGC和FullGC的触发条件是什么？](young-and-full-gc-triggers.md)



:::color4
Dubbo一次服务调用过程是怎样的？

如果让你实现一个dubbo，会考虑用那些技术解决哪些问题？

:::



Dubbo调用过程：[Dubbo的整体架构是怎么样的？](dubbo-architecture.md)

如何实现一个RPC框架：



:::color4
Zk的选主过程是怎么样的？zk脑裂的问题？

Zk可以用来做什么？用在哪些场景中？注册中心、分布式锁、分布式ID、master选举

:::



zk选主：[Zookeeper是选举机制是怎样的？](zookeeper-leader-election.md)

zk脑裂：[什么是脑裂？如何解决？](zookeeper-split-brain.md)

zk使用场景：[Zookeeper的典型应用场景有哪些？](zookeeper-use-cases.md)



:::color4
Seata框架用了干什么？分布式事务有哪些方案？TCC详细介绍下。Commit的时候失败了怎么办？

:::



分布式事务：[常见的分布式事务有哪些？](distributed-transaction-strategies.md)

TCC：[什么是TCC，和2PC有什么区别？](tcc-vs-two-phase-commit.md)



:::color4
架构设计的时候，首先考虑的三个要素是什么？可扩展性、高内聚低耦合、可用性

:::



架构设计原则：[常见的架构设计原则有哪些？](software-architecture-design-principles.md)

[架构设计中最重要的三个要素是什么？](software-architecture-design-priorities.md)
