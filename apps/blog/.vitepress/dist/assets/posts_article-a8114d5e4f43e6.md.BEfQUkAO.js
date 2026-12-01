import{_ as s,o as n,c as e,a7 as l}from"./chunks/framework.CawFhvtN.js";const p="/media/Java%E5%B9%B6%E5%8F%91/6b09052ae49081.png",u=JSON.parse('{"title":"什么是ThreadLocal，如何实现的？","description":"","frontmatter":{"title":"什么是ThreadLocal，如何实现的？","tags":["Java并发"]},"headers":[],"relativePath":"posts/article-a8114d5e4f43e6.md","filePath":"posts/article-a8114d5e4f43e6.md"}'),t={name:"posts/article-a8114d5e4f43e6.md"};function i(r,a,c,o,h,d){return n(),e("div",null,[...a[0]||(a[0]=[l('<h1 id="什么是threadlocal-如何实现的" tabindex="-1">什么是ThreadLocal，如何实现的？ <a class="header-anchor" href="#什么是threadlocal-如何实现的" aria-label="Permalink to &quot;什么是ThreadLocal，如何实现的？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>ThreadLocal是java.lang下面的一个类，是用来解决java多线程程序中并发问题的一种途径；通过为每一个线程创建一份共享变量的副本来保证各个线程之间的变量的访问和修改互相不影响；</p><p>ThreadLocal存放的值是线程内共享的，线程间互斥的，主要用于线程内共享一些数据，避免通过参数来传递，这样处理后，能够优雅的解决一些实际问题。</p><p>比如一次用户的页面操作请求，我们可以在最开始的filter中，把用户的信息保存在ThreadLocal中，在同一次请求中，在使用到用户信息，就可以直接到ThreadLocal中获取就可以了。</p><p>ThreadLocal有四个方法，分别为：</p><ul><li>initialValue <ul><li>返回此线程局部变量的初始值</li></ul></li><li>get <ul><li>返回此线程局部变量的当前线程副本中的值。如果这是线程第一次调用该方法，则创建并初始化此副本。</li></ul></li><li>set <ul><li>将此线程局部变量的当前线程副本中的值设置为指定值。许多应用程序不需要这项功能，它们只依赖于 initialValue() 方法来设置线程局部变量的值。</li></ul></li><li>remove <ul><li>移除此线程局部变量的值。</li></ul></li></ul><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="threadlocal的实现原理" tabindex="-1">ThreadLocal的实现原理 <a class="header-anchor" href="#threadlocal的实现原理" aria-label="Permalink to &quot;ThreadLocal的实现原理&quot;">​</a></h2><p>ThreadLocal中用于保存线程的独有变量的数据结构是一个内部类：ThreadLocalMap，也是k-v结构。</p><p>key就是当前的ThreadLocal对象，而v就是我们想要保存的值。</p><p><img src="'+p+`" alt="1688455495250-dba1fb17-44bb-4ec7-8270-1319f708086f.png"></p><p>上图中基本描述出了Thread、ThreadLocalMap以及ThreadLocal三者之间的包含关系。</p><p>**Thread类对象中维护了ThreadLocalMap成员变量，而ThreadLocalMap维护了以ThreadLocal为key，需要存储的数据为value的Entry数组。**这是它们三者之间的基本包含关系，我们需要进一步到源码中寻找踪迹。</p><p>查看Thread类，内部维护了两个变量，threadLocals和inheritableThreadLocals，它们的默认值是null，它们的类型是ThreadLocal.ThreadLocalMap，也就是ThreadLocal类的一个静态内部类ThreadLocalMap。</p><p>在静态内部类ThreadLocalMap维护一个数据结构类型为Entry的数组，节点类型如下代码所示：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>static class Entry extends WeakReference&lt;ThreadLocal&lt;?&gt;&gt; {</span></span>
<span class="line"><span>    /** The value associated with this ThreadLocal. */</span></span>
<span class="line"><span>    Object value;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    Entry(ThreadLocal&lt;?&gt; k, Object v) {</span></span>
<span class="line"><span>        super(k);</span></span>
<span class="line"><span>        value = v;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>从源码中我们可以看到，Entry结构实际上是继承了一个ThreadLocal类型的弱引用并将其作为key，value为Object类型。这里使用弱引用是否会产生问题，我们这里暂时不讨论，在文章结束的时候一起讨论一下，暂且可以理解key就是ThreadLocal对象。对于ThreadLocalMap，我们一起来了解一下其内部的变量：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>// 默认的数组初始化容量</span></span>
<span class="line"><span>private static final int INITIAL_CAPACITY = 16;</span></span>
<span class="line"><span>// Entry数组，大小必须为2的幂</span></span>
<span class="line"><span>private Entry[] table;</span></span>
<span class="line"><span>// 数组内部元素个数</span></span>
<span class="line"><span>private int size = 0;</span></span>
<span class="line"><span>// 数组扩容阈值，默认为0，创建了ThreadLocalMap对象后会被重新设置</span></span>
<span class="line"><span>private int threshold;</span></span></code></pre></div><p>这几个变量和HashMap中的变量十分类似，功能也类似。</p><p>ThreadLocalMap的构造方法如下所示：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> * Construct a new map initially containing (firstKey, firstValue).</span></span>
<span class="line"><span> * ThreadLocalMaps are constructed lazily, so we only create</span></span>
<span class="line"><span> * one when we have at least one entry to put in it.</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>ThreadLocalMap(ThreadLocal&lt;?&gt; firstKey, Object firstValue) {</span></span>
<span class="line"><span>    // 初始化Entry数组，大小 16</span></span>
<span class="line"><span>    table = new Entry[INITIAL_CAPACITY];</span></span>
<span class="line"><span>    // 用第一个键的哈希值对初始大小取模得到索引，和HashMap的位运算代替取模原理一样</span></span>
<span class="line"><span>    int i = firstKey.threadLocalHashCode &amp; (INITIAL_CAPACITY - 1);</span></span>
<span class="line"><span>    // 将Entry对象存入数组指定位置</span></span>
<span class="line"><span>    table[i] = new Entry(firstKey, firstValue);</span></span>
<span class="line"><span>    size = 1;</span></span>
<span class="line"><span>    // 初始化扩容阈值，第一次设置为10</span></span>
<span class="line"><span>    setThreshold(INITIAL_CAPACITY);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>从构造方法的注释中可以了解到，该构造方法是懒加载的，只有当我们创建一个Entry对象并需要放入到Entry数组的时候才会去初始化Entry数组。</p><h2 id="应用场景" tabindex="-1">应用场景 <a class="header-anchor" href="#应用场景" aria-label="Permalink to &quot;应用场景&quot;">​</a></h2><p><a href="./article-841b404ea1c8e0.html">ThreadLocal的应用场景有哪些？</a></p><h2 id="threadlocal内存泄露问题" tabindex="-1">ThreadLocal内存泄露问题 <a class="header-anchor" href="#threadlocal内存泄露问题" aria-label="Permalink to &quot;ThreadLocal内存泄露问题&quot;">​</a></h2><p><a href="./article-5419a7d17e4450.html">ThreadLocal为什么会导致内存泄漏？如何解决的？</a></p>`,27)])])}const L=s(t,[["render",i]]);export{u as __pageData,L as default};
