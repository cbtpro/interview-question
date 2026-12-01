import{_ as a,o as n,c as i,a7 as p}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"HashMap在get和put时经过哪些步骤？","description":"","frontmatter":{"title":"HashMap在get和put时经过哪些步骤？","tags":["集合类"]},"headers":[],"relativePath":"posts/article-baa101a283154f.md","filePath":"posts/article-baa101a283154f.md"}'),l={name:"posts/article-baa101a283154f.md"};function e(h,s,t,k,E,d){return n(),i("div",null,[...s[0]||(s[0]=[p(`<h1 id="hashmap在get和put时经过哪些步骤" tabindex="-1">HashMap在get和put时经过哪些步骤？ <a class="header-anchor" href="#hashmap在get和put时经过哪些步骤" aria-label="Permalink to &quot;HashMap在get和put时经过哪些步骤？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>对于HashMap来说，底层是基于散列算法实现，散列算法分为散列再探测和拉链式。HashMap 则使用了拉链式的散列算法，即采用数组+链表/红黑树来解决hash冲突，数组是HashMap的主体，链表主要用来解决哈希冲突。这个数组是Entry类型，它是HashMap的内部类，每一个Entry包含一个key-value键值对</p><h2 id="get方法" tabindex="-1">get方法 <a class="header-anchor" href="#get方法" aria-label="Permalink to &quot;get方法&quot;">​</a></h2><p>下面是JDK 1.8中HashMap的get方法的简要实现过程：</p><ol><li>首先，需要计算键的哈希值，并通过哈希值计算出在数组中的索引位置。</li><li>如果该位置上的元素为空，说明没有找到对应的键值对，直接返回null。</li><li>如果该位置上的元素不为空，遍历该位置上的元素，如果找到了与当前键相等的键值对，那么返回该键值对的值，否则返回null。</li></ol><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public V get(Object key) {</span></span>
<span class="line"><span>    Node&lt;K, V&gt; e;</span></span>
<span class="line"><span>    return (e = getNode(hash(key), key)) == null ? null : e.value;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>get 方法看起来很简单，就是通过同样的 hash 得到 key 的hash 值。重点看下 getNode方法：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>final Node&lt;K, V&gt; getNode(int hash, Object key) {</span></span>
<span class="line"><span>        //当前HashMap的散列表的引用</span></span>
<span class="line"><span>        Node&lt;K, V&gt;[] tab;</span></span>
<span class="line"><span>        //first：桶头元素</span></span>
<span class="line"><span>        //e：用于存放临时元素</span></span>
<span class="line"><span>        Node&lt;K, V&gt; first, e;</span></span>
<span class="line"><span>        //n：table 数组的长度</span></span>
<span class="line"><span>        int n;</span></span>
<span class="line"><span>        //元素中的 k</span></span>
<span class="line"><span>        K k;</span></span>
<span class="line"><span>        // 将 table 赋值为 tab，不等于null 说明有数据，(n = tab.length) &gt; 0 同理说明 table 中有数据</span></span>
<span class="line"><span>        //同时将 该位置的元素 赋值为 first</span></span>
<span class="line"><span>        if ((tab = table) != null &amp;&amp; (n = tab.length) &gt; 0 &amp;&amp; (first = tab[(n - 1) &amp; hash]) != null) {</span></span>
<span class="line"><span>            //定位到了桶的到的位置的元素就是想要获取的 key 对应的，直接返回该元素</span></span>
<span class="line"><span>            if (first.hash == hash &amp;&amp; ((k = first.key) == key || (key != null &amp;&amp; key.equals(k)))) {</span></span>
<span class="line"><span>                return first;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            //到这一步说明定位到的元素不是想要的，且该位置不仅仅有一个元素，需要判断是链表还是树</span></span>
<span class="line"><span>            if ((e = first.next) != null) {</span></span>
<span class="line"><span>                //是否已经树化</span></span>
<span class="line"><span>                if (first instanceof TreeNode) {</span></span>
<span class="line"><span>                    return ((TreeNode&lt;K, V&gt;) first).getTreeNode(hash, key);</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>                //处理链表的情况</span></span>
<span class="line"><span>                do {</span></span>
<span class="line"><span>                    //如果遍历到了就直接返回该元素</span></span>
<span class="line"><span>                    if (e.hash == hash &amp;&amp; ((k = e.key) == key || (key != null &amp;&amp; key.equals(k)))) {</span></span>
<span class="line"><span>                        return e;</span></span>
<span class="line"><span>                    }</span></span>
<span class="line"><span>                } while ((e = e.next) != null);</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        //遍历不到返回null</span></span>
<span class="line"><span>        return null;</span></span>
<span class="line"><span>    }</span></span></code></pre></div><h2 id="put方法" tabindex="-1">put方法 <a class="header-anchor" href="#put方法" aria-label="Permalink to &quot;put方法&quot;">​</a></h2><p>下面是JDK 1.8中HashMap的put方法的简要实现过程：</p><ol><li>首先，put方法会计算键的哈希值(通过调用hash方法)，并通过哈希值计算出在数组中的索引位置。</li><li>如果该位置上的元素为空，那么直接将键值对存储在该位置上。</li><li>如果该位置上的元素不为空，那么遍历该位置上的元素，如果找到了与当前键相等的键值对，那么将该键值对的值更新为当前值，并返回旧值。</li><li>如果该位置上的元素不为空，但没有与当前键相等的键值对，那么将键值对插入到链表或红黑树中（如果该位置上的元素数量超过了一个阈值，就会将链表转化为红黑树来提高效率）。</li><li>如果插入成功，返回被替换的值；如果插入失败，返回null。</li><li>插入成功后，如果需要扩容，那么就进行一次扩容操作。</li></ol><p>put方法的代码很简单，就一行代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public V put(K key, V value) {</span></span>
<span class="line"><span>return putVal(hash(key), key, value, false, true);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>核心其实是通过 <code>putValue</code>方法实现的，在传给<code>putValue</code>的参数中，先调用<code>hash</code>获取了一下hashCode。</p><p><a href="./article-46c1d3ce270976.html">HashMap的hash方法是如何实现的？</a></p><p><strong>putVal 方法主要实现如下，给大家增加了注释：</strong></p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span> /**</span></span>
<span class="line"><span>     * Implements Map.put and related methods.</span></span>
<span class="line"><span>     *</span></span>
<span class="line"><span>     * @param hash         key 的 hash 值</span></span>
<span class="line"><span>     * @param key          key 值</span></span>
<span class="line"><span>     * @param value        value 值</span></span>
<span class="line"><span>     * @param onlyIfAbsent true：如果某个 key 已经存在那么就不插了；false 存在则替换，没有则新增。这里为 false</span></span>
<span class="line"><span>     * @param evict        不用管了，我也不认识</span></span>
<span class="line"><span>     * @return previous value, or null if none</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    final V putVal(int hash, K key, V value, boolean onlyIfAbsent,</span></span>
<span class="line"><span>                   boolean evict) {</span></span>
<span class="line"><span>        // tab 表示当前 hash 散列表的引用</span></span>
<span class="line"><span>        Node&lt;K, V&gt;[] tab;</span></span>
<span class="line"><span>        // 表示具体的散列表中的元素</span></span>
<span class="line"><span>        Node&lt;K, V&gt; p;</span></span>
<span class="line"><span>        // n：表示散列表数组的长度</span></span>
<span class="line"><span>        // i：表示路由寻址的结果</span></span>
<span class="line"><span>        int n, i;</span></span>
<span class="line"><span>        // 将 table 赋值发给 tab ；如果 tab == null，说明 table 还没有被初始化。则此时是需要去创建 table 的</span></span>
<span class="line"><span>        // 为什么这个时候才去创建散列表？因为可能创建了 HashMap 时候可能并没有存放数据，如果在初始化 HashMap 的时候就创建散列表，势必会造成空间的浪费</span></span>
<span class="line"><span>        // 这里也就是延迟初始化的逻辑</span></span>
<span class="line"><span>        if ((tab = table) == null || (n = tab.length) == 0) {</span></span>
<span class="line"><span>            n = (tab = resize()).length;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        // 如果 p == null，说明寻址到的桶的位置没有元素。那么就将 key-value 封装到 Node 中，并放到寻址到的下标为 i 的位置</span></span>
<span class="line"><span>        if ((p = tab[i = (n - 1) &amp; hash]) == null) {</span></span>
<span class="line"><span>            tab[i] = newNode(hash, key, value, null);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        // 到这里说明 该位置已经有数据了，且此时可能是链表结构，也可能是树结构</span></span>
<span class="line"><span>        else {</span></span>
<span class="line"><span>            // e 表示找到了一个与当前要插入的key value 一致的元素</span></span>
<span class="line"><span>            Node&lt;K, V&gt; e;</span></span>
<span class="line"><span>            // 临时的 key</span></span>
<span class="line"><span>            K k;</span></span>
<span class="line"><span>            // p 的值就是上一步 if 中的结果即：此时的 (p = tab[i = (n - 1) &amp; hash]) 不等于 null</span></span>
<span class="line"><span>            // p 是原来的已经在 i 位置的元素，且新插入的 key 是等于 p中的key</span></span>
<span class="line"><span>            //说明找到了和当前需要插入的元素相同的元素（其实就是需要替换而已）</span></span>
<span class="line"><span>            if (p.hash == hash &amp;&amp; ((k = p.key) == key || (key != null &amp;&amp; key.equals(k))))</span></span>
<span class="line"><span>                //将 p 的值赋值给 e</span></span>
<span class="line"><span>                e = p;</span></span>
<span class="line"><span>                //说明已经树化，红黑树会有单独的文章介绍，本文不再赘述</span></span>
<span class="line"><span>            else if (p instanceof TreeNode) {</span></span>
<span class="line"><span>                e = ((TreeNode&lt;K, V&gt;) p).putTreeVal(this, tab, hash, key, value);</span></span>
<span class="line"><span>            } else {</span></span>
<span class="line"><span>                //到这里说明不是树结构，也不相等，那说明不是同一个元素，那就是链表了</span></span>
<span class="line"><span>                for (int binCount = 0; ; ++binCount) {</span></span>
<span class="line"><span>                    //如果 p.next == null 说明 p 是最后一个元素，说明，该元素在链表中也没有重复的，那么就需要添加到链表的尾部</span></span>
<span class="line"><span>                    if ((e = p.next) == null) {</span></span>
<span class="line"><span>                        //直接将 key-value 封装到 Node 中并且添加到 p的后面</span></span>
<span class="line"><span>                        p.next = newNode(hash, key, value, null);</span></span>
<span class="line"><span>                        // 当元素已经是 7了，再来一个就是 8 个了，那么就需要进行树化</span></span>
<span class="line"><span>                        if (binCount &gt;= TREEIFY_THRESHOLD - 1) {</span></span>
<span class="line"><span>                            treeifyBin(tab, hash);</span></span>
<span class="line"><span>                        }</span></span>
<span class="line"><span>                        break;</span></span>
<span class="line"><span>                    }</span></span>
<span class="line"><span>                    //在链表中找到了某个和当前元素一样的元素，即需要做替换操作了。</span></span>
<span class="line"><span>                    if (e.hash == hash &amp;&amp; ((k = e.key) == key || (key != null &amp;&amp; key.equals(k)))) {</span></span>
<span class="line"><span>                        break;</span></span>
<span class="line"><span>                    }</span></span>
<span class="line"><span>                    //将e(即p.next)赋值为e，这就是为了继续遍历链表的下一个元素（没啥好说的）下面有张图帮助大家理解。</span></span>
<span class="line"><span>                    p = e;</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            //如果条件成立，说明找到了需要替换的数据，</span></span>
<span class="line"><span>            if (e != null) {</span></span>
<span class="line"><span>                //这里不就是使用新的值赋值为旧的值嘛</span></span>
<span class="line"><span>                V oldValue = e.value;</span></span>
<span class="line"><span>                if (!onlyIfAbsent || oldValue == null) {</span></span>
<span class="line"><span>                    e.value = value;</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>                //这个方法没用，里面啥也没有</span></span>
<span class="line"><span>                afterNodeAccess(e);</span></span>
<span class="line"><span>                //HashMap put 方法的返回值是原来位置的元素值</span></span>
<span class="line"><span>                return oldValue;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        // 上面说过，对于散列表的 结构修改次数，那么就修改 modCount 的次数</span></span>
<span class="line"><span>        ++modCount;</span></span>
<span class="line"><span>        //size 即散列表中的元素的个数，添加后需要自增，如果自增后的值大于扩容的阈值，那么就触发扩容操作</span></span>
<span class="line"><span>        if (++size &gt; threshold) {</span></span>
<span class="line"><span>            resize();</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        //啥也没干</span></span>
<span class="line"><span>        afterNodeInsertion(evict);</span></span>
<span class="line"><span>        //原来位置没有值，那么就返回 null 呗</span></span>
<span class="line"><span>        return null;</span></span>
<span class="line"><span>    }</span></span></code></pre></div><h1 id="知识扩展" tabindex="-1">知识扩展 <a class="header-anchor" href="#知识扩展" aria-label="Permalink to &quot;知识扩展&quot;">​</a></h1><h2 id="hashmap如何定位key" tabindex="-1">HashMap如何定位key <a class="header-anchor" href="#hashmap如何定位key" aria-label="Permalink to &quot;HashMap如何定位key&quot;">​</a></h2><p>先通过 <code>(table.length - 1) &amp; (key.hashCode ^ (key.hashCode &gt;&gt;&gt; 16))</code>定位到key位于哪个table中，然后再通过<code>key.equals(rowKey)</code>来判断两个key是否相同，综上，是先通过hashCode和equals来定位KEY的。</p><p>源码如下：</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">static</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> final</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> int</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> hash</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Object key) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    int</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> h;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (key </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">==</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 0</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> :</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (h </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> key.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">hashCode</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">^</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (h </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;&gt;&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 16</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">final</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> V </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">putVal</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">int</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> hash, K key, V value, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">boolean</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> onlyIfAbsent, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">boolean</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> evict) {</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">    // ...省略</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> ((p </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> tab[i </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (n </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">-</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&amp;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> hash]) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">==</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            tab[i] </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> newNode</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(hash, key, value, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    else</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        Node&lt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">K</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">V</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt; e; K k;</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">        // 这里会通过equals判断</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">        if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (p.hash </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">==</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> hash </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&amp;&amp;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> ((k </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> p.key) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">==</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> key </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">||</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (key </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">!=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> &amp;&amp;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> key.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">equals</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(k))))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> p;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">        else</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (p </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">instanceof</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> TreeNode)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> ((TreeNode</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&lt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">K,V</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)p).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">putTreeVal</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">this</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, tab, hash, key, value);</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">    // ...省略</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    return</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>所以，在使用HashMap的时候，尽量用String和Enum等已经实现过hashCode和equals方法的官方库类，如果一定要自己的类，就一定要实现hashCode和equals方法</p><h3 id="hashmap定位tableindex的骚操作" tabindex="-1">HashMap定位tableIndex的骚操作 <a class="header-anchor" href="#hashmap定位tableindex的骚操作" aria-label="Permalink to &quot;HashMap定位tableIndex的骚操作&quot;">​</a></h3><p>通过源码发现，hashMap定位tableIndex的时候，是通过<code>(table.length - 1) &amp; (key.hashCode ^ (key.hashCode &gt;&gt; 16))</code>，而不是常规的<code>key.hashCode % (table.length)</code>呢？</p><ol><li>为什么是用&amp;而不是用%：因为&amp;是基于内存的二进制直接运算，比转成十进制的取模快的多。以下运算等价：<code>X % 2^n = X &amp; (2^n – 1)</code>。这也是hashMap每次扩容都要到2^n的原因之一</li><li>为什么用key.hash ^ (key.hash &gt;&gt; 16)而不是用key.hash：这是因为增加了扰动计算，使得hash分布的尽可能均匀。因为hashCode是int类型，虽然能映射40亿左右的空间，但是，HashMap的table.length毕竟不可能有那么大，所以为了使hash%table.length之后，分布的尽可能均匀，就需要对实例的hashCode的值进行扰动，说白了，就是将hashCode的高16和低16位，进行异或，使得hashCode的值更加分散一点。</li></ol><h2 id="hashmap的key为null时-没有hashcode是如何存储的" tabindex="-1">HashMap的key为null时，没有hashCode是如何存储的？ <a class="header-anchor" href="#hashmap的key为null时-没有hashcode是如何存储的" aria-label="Permalink to &quot;HashMap的key为null时，没有hashCode是如何存储的？&quot;">​</a></h2><p>HashMap对key=null的case做了特殊的处理，key值为null的kv对，总是会放在数组的第一个元素中，如下源码所示：</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">private</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> V </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">putForNullKey</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(V value) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    for</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (Entry&lt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">K</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">V</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt; e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> table[</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]; e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">!=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">; e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> e.next) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">        if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (e.key </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">==</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            V oldValue </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> e.value;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            e.value </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> value;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            e.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">recordAccess</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">this</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">            return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> oldValue;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    modCount</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">++</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    addEntry</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, value, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    return</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">private</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> V </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getForNullKey</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">() {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    for</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (Entry&lt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">K</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">V</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt; e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> table[</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]; e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">!=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">; e </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> e.next) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">        if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (e.key </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">==</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">            return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> e.value;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    return</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h2 id="hashmap的value可以为null吗-有什么优缺点" tabindex="-1">HashMap的value可以为null吗？有什么优缺点？ <a class="header-anchor" href="#hashmap的value可以为null吗-有什么优缺点" aria-label="Permalink to &quot;HashMap的value可以为null吗？有什么优缺点？&quot;">​</a></h2><p>HashMap的key和value都可以为null，优点很明显，不会因为调用者的粗心操作就抛出NPE这种RuntimeException，但是缺点也很隐蔽，就像下面的代码一样：</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 调用远程RPC方法，获取map</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Map&lt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">String</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">Object</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt; map </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> remoteMethod.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">queryMap</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 如果包含对应key，则进行业务处理</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(map.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">contains</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(KEY)) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    String value </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (String)map.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">get</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(KEY);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    System.out.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">println</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(value);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>虽然<code>map.contains(key)</code>，但是<code>map.get(key)==null</code>，就会导致后面的业务逻辑出现NPE问题</p>`,34)])])}const y=a(l,[["render",e]]);export{g as __pageData,y as default};
