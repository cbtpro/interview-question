import{_ as n,o as s,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"LongAdder和AtomicLong的区别？","description":"","frontmatter":{"title":"LongAdder和AtomicLong的区别？","tags":["Java并发"]},"headers":[],"relativePath":"posts/article-b85218c5f68791.md","filePath":"posts/article-b85218c5f68791.md"}'),l={name:"posts/article-b85218c5f68791.md"};function t(i,a,o,c,d,r){return s(),e("div",null,[...a[0]||(a[0]=[p(`<h1 id="longadder和atomiclong的区别" tabindex="-1">LongAdder和AtomicLong的区别？ <a class="header-anchor" href="#longadder和atomiclong的区别" aria-label="Permalink to &quot;LongAdder和AtomicLong的区别？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>LongAdder是Java 8中推出了一个新的类，主要是为了解决AtomicLong在多线程竞争激烈的情况下性能并不高的问题。它主要是采用分段+CAS的方式来提升原子操作的性能。</p><p>相比于AtomicLong，LongAdder有更好的性能，但是LongAdder是典型的以空间换时间的实现方式，所以他所需要用到的空间更大， 而且LongAdder可能存在结果不准确的问题，而AtomicLong并不会。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="atomiclong实现原理" tabindex="-1">AtomicLong实现原理 <a class="header-anchor" href="#atomiclong实现原理" aria-label="Permalink to &quot;AtomicLong实现原理&quot;">​</a></h2><p>AtomicLong和AtomicInteger、AtomicDouble�等其他原子操作的类一样，都是基于Unsafe�实现的。Unsafe�是一个用来进行硬件级别的原子操作的工具类。在AtomicLong�中定义如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>private static final Unsafe unsafe = Unsafe.getUnsafe();</span></span></code></pre></div><p>并且通过在类中定义一个volatile的变量用来计数：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>private volatile long value;</span></span></code></pre></div><p>以下几个常用的方法具体实现如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>    public final long incrementAndGet() {</span></span>
<span class="line"><span>        return unsafe.getAndAddLong(this, valueOffset, 1L) + 1L;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public final long addAndGet(long delta) {</span></span>
<span class="line"><span>        return unsafe.getAndAddLong(this, valueOffset, delta) + delta;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public final boolean compareAndSet(long expect, long update) {</span></span>
<span class="line"><span>        return unsafe.compareAndSwapLong(this, valueOffset, expect, update);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>		public final long getAndSet(long newValue) {</span></span>
<span class="line"><span>        return unsafe.getAndSetLong(this, valueOffset, newValue);</span></span>
<span class="line"><span>    }</span></span></code></pre></div><p>可以看到，都是基于unsafe来实现的，其实就是调用了底层的CAS操作来进行原子操作的。</p><h2 id="longadder实现原理" tabindex="-1">LongAdder实现原理 <a class="header-anchor" href="#longadder实现原理" aria-label="Permalink to &quot;LongAdder实现原理&quot;">​</a></h2><p>JDK 1.8中的LongAdder继承自抽象类java.util.concurrent.atomic.Striped64�的，这个类也是JDK 1.8中新增的，他主要就是用来在给并发场景中提供计数支持的。</p><p>Striped64的设计思路和ConcurrentHashMap类似，都是希望通过分散竞争的方式来提升并发的性能。再具体是线上，主要依赖了其中的以下两个字段：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * Table of cells. When non-null, size is a power of 2.</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    transient volatile Cell[] cells;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * Base value, used mainly when there is no contention, but also as</span></span>
<span class="line"><span>     * a fallback during table initialization races. Updated via CAS.</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    transient volatile long base;</span></span></code></pre></div><p>通过查看LongAdder中的add方法的代码，我们其实就能很容易的理解他的实现细节：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>    public void add(long x) {</span></span>
<span class="line"><span>        Cell[] as; long b, v; int m; Cell a;</span></span>
<span class="line"><span>        if ((as = cells) != null || !casBase(b = base, b + x)) {</span></span>
<span class="line"><span>            boolean uncontended = true;</span></span>
<span class="line"><span>            if (as == null || (m = as.length - 1) &lt; 0 ||</span></span>
<span class="line"><span>                (a = as[getProbe() &amp; m]) == null ||</span></span>
<span class="line"><span>                !(uncontended = a.cas(v = a.value, v + x)))</span></span>
<span class="line"><span>                longAccumulate(x, null, uncontended);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span></code></pre></div><p>首先就是先尝试通过CAS更新计数器base的值，如果在竞争不激烈的情况下，是可以直接更新成功的，如果直接成功那就和AtomicLong一样了。</p><p>但是如果更新失败，那么则是认为当前的并发竞争比较激烈，那么就会尝试通过cells数组来分散计数</p><p>Striped64根据线程来计算哈希，然后将不同的线程分散到不同的Cell数组的index上，然后这个线程的计数内容就会保存在该Cell的位置上面，基于这种设计，最后的总计数需要结合base以及散落在Cell数组中的计数内容。</p><p>是不是看上去和ConcurrentHashMap的分段锁很像。</p><p>当需要进行统计数量的时候，则需要结合base和cells一起做统计，其实就是把他们的值都加在一起。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public long sum() {</span></span>
<span class="line"><span>    Cell[] as = cells; Cell a;</span></span>
<span class="line"><span>    long sum = base;</span></span>
<span class="line"><span>    if (as != null) {</span></span>
<span class="line"><span>        for (int i = 0; i &lt; as.length; ++i) {</span></span>
<span class="line"><span>            if ((a = as[i]) != null)</span></span>
<span class="line"><span>                sum += a.value;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    return sum;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>�</p><h3 id="longadder为什么可能会不准确" tabindex="-1">LongAdder为什么可能会不准确 <a class="header-anchor" href="#longadder为什么可能会不准确" aria-label="Permalink to &quot;LongAdder为什么可能会不准确&quot;">​</a></h3><p>通过查看LongAdder的代码了解了他的原理之后，很容易可以发现一个问题，那就是其实LongAdder的累加结果可能是不准的。没错，其实在JDK的源码中也明确的说了：</p><blockquote><p>Returns the current sum. The returned value is NOT an atomic snapshot; invocation in the absence of concurrent updates returns an accurate result, but concurrent updates that occur while the sum is being calculated might not be incorporated.</p></blockquote><p>以上，就是LongAdder的sum方法的说明，其实就是：在没有并发更新的情况下sum方法将返回准确的结果，但是在计算总和时发生的并发更新可能不会被计算进来，所以就有可能会不准确。</p><h3 id="doubleadder�" tabindex="-1">DoubleAdder� <a class="header-anchor" href="#doubleadder�" aria-label="Permalink to &quot;DoubleAdder�&quot;">​</a></h3><p>除了LongAdder以外，JDK 1.8中还提供了针对浮点数进行原子操作的DoubleAdder，他也是基于Striped64实现的，原理和LongAdder并无差别。</p><h2 id="适用场景" tabindex="-1">适用场景 <a class="header-anchor" href="#适用场景" aria-label="Permalink to &quot;适用场景&quot;">​</a></h2><p>相比于AtomicLong，LongAdder性能更好，但是有一个小缺点就是有可能返回值没那么准确，但是也只是在并发极高，刚好返回sum时候有其他原子操作在进行累加的时候才会出现。</p><p>基于以上的特性，LongAdder比较适合于并发竞争激烈，但是对数据准确度要求并不是百分之百准确的场景，比如微博点赞、文章阅读量的统计等等场景中。</p><h2 id="" tabindex="-1"><a class="header-anchor" href="#" aria-label="Permalink to &quot;&quot;">​</a></h2>`,36)])])}const h=n(l,[["render",t]]);export{g as __pageData,h as default};
