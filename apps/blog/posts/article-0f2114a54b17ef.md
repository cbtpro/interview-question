---
title: "实现一个LRU缓存淘汰策略，支持get和put操作"
tags:
  - "编程题"
---

# 实现 LRU 缓存，支持 get 和 put

## 题目

实现一个容量固定的缓存。命中 `get`、插入和更新都将对应键标为最近使用。新键插入后若容量超限，淘汰最久未访问的键。未命中时返回 `null`，容量为 `0` 时不保存条目。

例如容量为 `2` 时，依次保存 `A` 和 `B`，再读取 `A`，然后保存 `C`，此时应淘汰 `B`。更新 `A` 的值只会刷新它的访问顺序。

## 使用 LinkedHashMap

将 `LinkedHashMap` 的 `accessOrder` 设为 `true`。此时迭代顺序从最久未使用到最近使用，命中的 `get` 和成功的 `put` 会刷新访问顺序。插入后由 `removeEldestEntry` 决定是否移除首项。

```java
import java.util.LinkedHashMap;
import java.util.Map;

public class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    public LRUCache(int capacity) {
        super(capacity, 0.75f, true);
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}
```

## 手写哈希表与双向链表

哈希表保存键到链表节点的映射。命中或更新时直接移动该节点，省去按键扫描链表的开销。哨兵节点连接链表首尾，`sentinel.next` 是最久未使用的节点，`sentinel.previous` 是最近使用的节点。

```java
import java.util.HashMap;
import java.util.Map;

public class ManualLRUCache<K, V> {
    private static final class Node<K, V> {
        final K key;
        V value;
        Node<K, V> previous;
        Node<K, V> next;

        Node(K key, V value) {
            this.key = key;
            this.value = value;
        }
    }

    private final int capacity;
    private final Map<K, Node<K, V>> entries = new HashMap<>();
    private final Node<K, V> sentinel = new Node<>(null, null);

    public ManualLRUCache(int capacity) {
        if (capacity < 0) {
            throw new IllegalArgumentException("capacity must be non-negative");
        }
        this.capacity = capacity;
        sentinel.previous = sentinel;
        sentinel.next = sentinel;
    }

    public synchronized V get(K key) {
        Node<K, V> entry = entries.get(key);
        if (entry == null) {
            return null;
        }
        unlink(entry);
        append(entry);
        return entry.value;
    }

    public synchronized void put(K key, V value) {
        Node<K, V> entry = entries.get(key);
        if (entry == null) {
            entry = new Node<>(key, value);
            entries.put(key, entry);
        } else {
            entry.value = value;
            unlink(entry);
        }
        append(entry);

        if (entries.size() > capacity) {
            Node<K, V> eldest = sentinel.next;
            unlink(eldest);
            entries.remove(eldest.key);
        }
    }

    private void unlink(Node<K, V> entry) {
        entry.previous.next = entry.next;
        entry.next.previous = entry.previous;
    }

    private void append(Node<K, V> entry) {
        entry.previous = sentinel.previous;
        entry.next = sentinel;
        sentinel.previous.next = entry;
        sentinel.previous = entry;
    }
}
```

## 复杂度

两种实现的 `get` 和 `put` 平均为 `O(1)`，空间复杂度为 `O(capacity)`。使用前一种实现时，多个线程共享实例需要外部同步，因为命中的 `get` 也会更新访问顺序。
