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
      article('java-pass-by-value', 'Java 的参数传递'),
      article('java-collections-hierarchy', 'Java 集合分类'),
      article('hashmap-get-and-put', 'HashMap 的 get 与 put'),
      article('understanding-thread-safety', '理解线程安全'),
      article('java-memory-model', 'Java 内存模型'),
      article('thread-pool-implementation', '线程池的工作原理'),
      article('jvm-runtime-memory-areas', 'JVM 运行时内存区域'),
      article('jvm-garbage-collection-algorithms', 'JVM 垃圾回收算法'),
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
      article('mysql-query-execution-pipeline', 'MySQL 的 SQL 执行过程'),
      article('mysql-and-mongodb-index-trees', 'MySQL 为什么使用 B+ 树'),
      article('database-transaction-basics', '数据库事务'),
      article('mysql-transaction-isolation-levels', 'MySQL 事务隔离级别'),
      article('redis-data-types', 'Redis 数据类型'),
      article('redis-database-consistency-strategies', 'Redis 与数据库一致性'),
      article('cap-theorem-tradeoffs', 'CAP 理论'),
      article('distributed-lock-design-considerations', '分布式锁的设计要点'),
      article('distributed-transactions', '分布式事务'),
    ],
  },
]
