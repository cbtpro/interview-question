export type StudyStep = { url: string; title: string }
export type StudyPath = { id: string; title: string; description: string; steps: StudyStep[] }

function article(slug: string, title: string): StudyStep {
  return { url: '/posts/' + slug + '.html', title }
}

export const studyPaths: StudyPath[] = [
  {
    id: 'java-core',
    title: 'Java 核心进阶',
    description: '从语言基础和集合出发，理解并发执行及 JVM 的内存管理。',
    steps: [
      article('article-4d12b4d681f11d', 'Java 的参数传递'),
      article('article-a63840ad6fcb0f', 'Java 集合分类'),
      article('article-baa101a283154f', 'HashMap 的 get 与 put'),
      article('article-e78f0b92c522cc', '理解线程安全'),
      article('article-61eec0cceb081c', 'Java 内存模型'),
      article('article-d9503bb97177cb', '线程池的工作原理'),
      article('article-13234bbdb8c458', 'JVM 运行时内存区域'),
      article('article-acd792b3648263', 'JVM 垃圾回收算法'),
    ],
  },
  {
    id: 'algorithms',
    title: '算法面试练习',
    description: '从数组、链表和栈入手，逐步练习树、回溯与动态规划。',
    steps: [
      article('binary-search', '二分查找的边界'),
      article('reverse-linked-list', '反转单链表'),
      article('linked-list-cycle', '判断单链表是否有环'),
      article('min-stack', '设计最小栈'),
      article('rebuild-binary-tree', '根据前序和中序遍历重建二叉树'),
      article('permutations', '互异整数的全排列'),
      article('unique-paths', '网格中的不同路径'),
    ],
  },
  {
    id: 'backend-systems',
    title: '数据存储与分布式',
    description: '掌握数据库查询与事务，再处理缓存和跨服务一致性问题。',
    steps: [
      article('article-8e6d4f11013d7e', 'MySQL 的 SQL 执行过程'),
      article('article-68b0d5d4fe5ade', 'MySQL 为什么使用 B+ 树'),
      article('article-32bdb3498c4cb4', '数据库事务'),
      article('article-66955ad57826fa', 'MySQL 事务隔离级别'),
      article('article-db087968b20636', 'Redis 数据类型'),
      article('article-34eac930fe6627', 'Redis 与数据库一致性'),
      article('article-e55c1e847a54d8', 'CAP 理论'),
      article('article-17cf549d53a526', '分布式锁的设计要点'),
      article('article-dd32a7eab74c53', '分布式事务'),
    ],
  },
]
