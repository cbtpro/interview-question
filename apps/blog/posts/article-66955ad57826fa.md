---
title: "MySQL中的事务隔离级别？"
tags:
  - "MySQL"
---

# MySQL中的事务隔离级别？

# 典型回答
我们都知道，数据库是是支持多个事务同时执行的，而这些同时执行的事务能不能看到别的事务更改的数据呢？能看到哪些数据？这就是事务隔离级别来规定的。



所谓事务隔离级别，是数据库管理系统（DBMS）中用于定义**事务处理过程中不同事务之间可见性和相互影响程度**的一套标准。



事务隔离级别的主要目的是平衡数据的一致性和系统的并发性，一般来说更高的隔离级别虽然能提高数据的一致性，但同时也可能降低系统的并发能力。



SQL-92 标准定义了 4 种隔离级别来解决脏读、幻读、不可重复读等这些异常情况，从高到底依次为：**可串行化(Serializable)、可重复读(Repeatable reads)、提交读(Read committed)、未提交读(Read uncommitted)。**



**未提交读(Read uncommitted)**是最低的隔离级别。通过名字我们就可以知道，在这种事务隔离级别下，一个事务可以读到另外一个事务未提交的数据。这种隔离级别下会存在幻读、不可重复读和脏读的问题。



**提交读（Read Committed）**可以避免脏读。一个事务无法读到另一个事务尚未提交的修改。在 InnoDB 中，普通查询仍可以读到修改前已提交的版本。



**可重复读(Repeatable reads)**，由于提交读隔离级别会产生不可重复读的读现象。所以，比提交读更高一个级别的隔离级别就可以解决不可重复读的问题。这种隔离级别就叫可重复读。但是这种隔离级别没办法彻底解决幻读。



**可串行化(Serializable)**是最高的隔离级别，前面提到的所有的隔离级别都无法解决的幻读，在可串行化的隔离级别中可以解决。



![1671361908245-fbc00be3-2782-40d9-b7a8-1cea0602e706.png](/media/MySQL/2ddb0c25864546.png)



以上是 SQL-92 对隔离级别和读现象的定义。MySQL 8.4 的 InnoDB 默认使用 **可重复读（Repeatable Read）**。同一事务中的普通 `SELECT` 读取首次一致性读建立的快照，因此重复执行同一查询时，不会看见其他事务之后提交的新行。锁定读（例如 `SELECT ... FOR UPDATE`）则读取较新的数据并加锁。唯一索引的唯一等值条件通常只锁匹配的记录，范围条件则可使用间隙锁或临键锁来防止其他事务在扫描范围内插入记录。分析可见性时，先区分普通查询和锁定读。参见 [MySQL 8.4 InnoDB 事务隔离级别](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html)。



# 扩展知识


## 事务隔离级别相关命令


在 MySQL 8.0 及后续版本中，可以使用下列命令：

```sql
SELECT @@SESSION.transaction_isolation;
SELECT @@GLOBAL.transaction_isolation;

SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SET GLOBAL TRANSACTION ISOLATION LEVEL REPEATABLE READ;

START TRANSACTION;
```

`SET SESSION` 设置当前会话后续事务的隔离级别，`SET GLOBAL` 设置新会话的默认隔离级别。`START TRANSACTION` 显式开始一次事务，`SET autocommit = 0` 则改变当前会话的自动提交模式。参见 [MySQL 8.4 SET TRANSACTION](https://dev.mysql.com/doc/refman/8.4/en/set-transaction.html)。



## 为什么MySQL默认的事务隔离级别是RR？


[为什么MySQL默认使用RR隔离级别？](article-1a71d2bf0931a4.md)
