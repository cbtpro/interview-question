---
title: "3年经验，智慧园区，mysql，Redis"
tags:
  - "面经实战"
---

# 3年经验，智慧园区，mysql，Redis

# 面试者背景


:::warning
3年经验，2家公司（新能源，to B业务），智慧园区-智慧物业-能耗管理

能耗管理业务介绍一下，智能控制、能耗统计、性能优化、数据准确度提升、稳定性，

性能优化、数据准确度、稳定性，分别做了哪些事情？换成adb、业务宽表拆解，

数据库切换如何保证的稳定？代码中多数据源的管理是怎么做的？

为啥adb查询快知道么？

项目中有难度的地方有吗？

Netty相比原生的IO模型有啥优势？封装NIO、粘包/拆包、IO多路复用、reactor模型

为啥Netty不基于AIO做呢。NIO用的是堆内内存还是堆外内存？directByteBuffer为啥用堆外内存？零拷贝，堆外内存溢出如何排查，dump对堆外内存有用吗？netty适合用在什么场景中？im、通信、

Innodb的索引介绍下？B+树。Innodb中的B+树长什么样？只有叶子节点之间有双向指针吗？叶子节点的没条记录之间是如何关联的？

Innodb的索引结构和myisam有区别吗？myisam有聚簇索引吗？

创建索引的时候需要考虑哪些问题？使用频率、查询条件、前缀长度、

什么时候会考虑用联合索引？如果只有一个条件查就没有建联合索引的必要了么？

索引是越多越好么？a,b联合索引，在写SQL的时候where a = xx and b=xx 的顺序有关系吗？

Mysql优化器都会做哪些方面的优化？索引选择。

如果优化器选错了索引怎么办？force index

有哪些情况会导致慢SQL？没走索引、索引失效、数据量大、多表join、

有没有可能走了索引还是很慢？如何确认一个SQL有没有走索引？type、extra，

using index是什么意思？using where一定没走索引吗？

Mysql的主从原理介绍一下。主从延迟如何排查？

Mysql中用like能走索引吗？‘abc%’可以，‘%abc’这种有办法优化吗？

Mysql了解过8.0吗？redis有一批key瞬时过期了，会导致什么问题？怎么解决呢？

redis有一批key瞬时过期了，除了影响数据库，还有其他影响吗？读写会变慢吗？单线程。

Key过期会立即删除吗？redis的big key问题？很大是多大？会有什么问题？如何解决呢？怎么拆？按照日期

分库分表介绍下？单表数据量大导致查询慢，除了考虑分表之外，还有哪些方案？归档（冷热分离）、缓存、

数据量的话，你觉得做分库分表一定是一个好的方案吗？

:::

# 题目解析




:::color4
Netty相比原生的IO模型有啥优势？封装NIO、粘包/拆包、IO多路复用、reactor模型

为啥Netty不基于AIO做呢。NIO用的是堆内内存还是堆外内存？directByteBuffer为啥用堆外内存？零拷贝，堆外内存溢出如何排查，dump对堆外内存有用吗？netty适合用在什么场景中？im、通信、

:::



[](article-377826c779c22a.md)



[](article-ab85224109d90a.md)



:::color4
Innodb的索引介绍下？B+树。Innodb中的B+树长什么样？只有叶子节点之间有双向指针吗？叶子节点的没条记录之间是如何关联的？

Innodb的索引结构和myisam有区别吗？myisam有聚簇索引吗？

:::



[](article-5f194e6c1d60c2.md)



[](article-6405a8c9c8b297.md)



:::color4
创建索引的时候需要考虑哪些问题？使用频率、查询条件、前缀长度、

什么时候会考虑用联合索引？如果只有一个条件查就没有建联合索引的必要了么？

索引是越多越好么？

:::



[](article-a3f83d11d6d52c.md)



:::color4
a,b联合索引，在写SQL的时候where a = xx and b=xx 的顺序有关系吗？

Mysql优化器都会做哪些方面的优化？索引选择。

如果优化器选错了索引怎么办？force index

:::



[](article-771f7d67220f30.md)



[](article-415cc71ecc24ac.md)





:::color4
有哪些情况会导致慢SQL？没走索引、索引失效、数据量大、多表join、

有没有可能走了索引还是很慢？

:::



[](article-4e99dd84ad466f.md)



[](article-415cc71ecc24ac.md)



:::color4
如何确认一个SQL有没有走索引？type、extra，

using index是什么意思？using where一定没走索引吗？

:::





[](article-4c4642e952ed8b.md)



:::color4
Mysql的主从原理介绍一下。主从延迟如何排查？

:::



[](article-43cc71f60ba968.md)



:::color4
Mysql中用like能走索引吗？‘abc%’可以，‘%abc’这种有办法优化吗？

:::



[](article-f424467e9bb273.md)



:::color4
Mysql了解过8.0吗？

:::



[](article-c04df12ddb17e0.md)



:::color4
redis有一批key瞬时过期了，会导致什么问题？怎么解决呢？

redis有一批key瞬时过期了，除了影响数据库，还有其他影响吗？读写会变慢吗？单线程。

:::



[](article-3b04dca268fb35.md)



[](article-29059042974c29.md)





:::color4
Key过期会立即删除吗？

:::



[](article-7fc018280994f5.md)



:::color4
redis的big key问题？很大是多大？会有什么问题？如何解决呢？怎么拆？按照日期

:::



[](article-d3062209acbf83.md)





:::color4
分库分表介绍下？单表数据量大导致查询慢，除了考虑分表之外，还有哪些方案？归档（冷热分离）、缓存、

数据量的话，你觉得做分库分表一定是一个好的方案吗？

:::



[](article-4aef423d099e83.md)
