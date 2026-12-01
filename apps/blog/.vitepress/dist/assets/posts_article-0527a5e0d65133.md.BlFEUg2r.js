import{_ as n,o as s,c as e,a7 as t}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"什么是强引用、软引用、弱引用和虚引用？","description":"","frontmatter":{"title":"什么是强引用、软引用、弱引用和虚引用？","tags":["JVM"]},"headers":[],"relativePath":"posts/article-0527a5e0d65133.md","filePath":"posts/article-0527a5e0d65133.md"}'),p={name:"posts/article-0527a5e0d65133.md"};function l(i,a,c,r,o,d){return s(),e("div",null,[...a[0]||(a[0]=[t(`<h1 id="什么是强引用、软引用、弱引用和虚引用" tabindex="-1">什么是强引用、软引用、弱引用和虚引用？ <a class="header-anchor" href="#什么是强引用、软引用、弱引用和虚引用" aria-label="Permalink to &quot;什么是强引用、软引用、弱引用和虚引用？&quot;">​</a></h1><p>在Java中，强引用、软引用、弱引用和虚引用是用于管理对象生命周期的不同类型的引用。它们的主要作用是<strong>帮助垃圾回收器（GC）决定何时回收对象，从而更高效地管理内存。</strong></p><p><strong>强软弱虚，按照这个顺序，对象的引用的强度越来越弱。</strong></p><h2 id="强引用" tabindex="-1">强引用 <a class="header-anchor" href="#强引用" aria-label="Permalink to &quot;强引用&quot;">​</a></h2><p>强引用是Java的默认引用形式，使用时不需要显示定义。如果一个对象具有强引用，那垃圾回收器绝不会回收它（可达时）。当内存空间不足，Java虚拟机宁愿抛出OutOfMemoryError错误，使程序异常终止，也不会靠随意回收具有强引用的对象来解决内存不足的问题。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>String[] arr = new String[]{&quot;a&quot;, &quot;b&quot;, &quot;c&quot;};</span></span></code></pre></div><h4 id="案例" tabindex="-1">案例 <a class="header-anchor" href="#案例" aria-label="Permalink to &quot;案例&quot;">​</a></h4><p>强引用是默认的引用方式，我们创建的new 一个对象，就是用的强引用，即如果引用一直在，就不会被 GC 回收掉。</p><p>在集合中， 如我们常见的<code>HashMap</code>使用的引用就是强引用，也就是说垃圾收集的时候，Map中引用的对象不会被GC掉。</p><h3 id="软引用" tabindex="-1">软引用 <a class="header-anchor" href="#软引用" aria-label="Permalink to &quot;软引用&quot;">​</a></h3><p>软引用是一种相对较弱的引用类型，用于表示对对象的“非强”引用。</p><p>软引用是使用SoftReference来创建对象的方式，如<code>SoftReference&amp;lt;Object&gt; softRef = new SoftReference&lt;&gt;(new Object());</code>就是软引用。</p><p>当内存不足时，垃圾回收器会优先回收软引用指向的对象，以释放内存。软引用可以在系统内存充足时保留对象，以提高性能（缓存机制）。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>SoftReference&lt;String[]&gt; softBean = new SoftReference&lt;String[]&gt;(new String[]{&quot;a&quot;, &quot;b&quot;, &quot;c&quot;});</span></span></code></pre></div><h4 id="案例-1" tabindex="-1">案例 <a class="header-anchor" href="#案例-1" aria-label="Permalink to &quot;案例&quot;">​</a></h4><p>在 Guava Cache 中，有关于软引用的使用：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>class LocalCache&lt;K, V&gt; extends AbstractMap&lt;K, V&gt; implements ConcurrentMap&lt;K, V&gt; {</span></span>
<span class="line"><span>  static class SoftValueReference&lt;K, V&gt; extends SoftReference&lt;V&gt; implements ValueReference&lt;K, V&gt; {</span></span>
<span class="line"><span>      final ReferenceEntry&lt;K, V&gt; entry;</span></span>
<span class="line"><span>  </span></span>
<span class="line"><span>      SoftValueReference(ReferenceQueue&lt;V&gt; queue, V referent, ReferenceEntry&lt;K, V&gt; entry) {</span></span>
<span class="line"><span>          super(referent, queue);</span></span>
<span class="line"><span>          this.entry = entry;</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p><code>LocalCache</code> 类用到了 <code>SoftReference</code> 来实现软引用缓存。通过软引用，来方便在内存不足时能自动回收缓存对象，来避免 OOM 的发生。</p><h3 id="弱引用" tabindex="-1">弱引用 <a class="header-anchor" href="#弱引用" aria-label="Permalink to &quot;弱引用&quot;">​</a></h3><p>弱引用比软引用更弱。被弱引用指向的对象只能存活到下一次垃圾回收之前。弱引用是使用WeakReference来创建对象的方式，<code>WeakReference&amp;lt;Object&gt; weakRef = new WeakReference&lt;&gt;(new Object());</code></p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>WeakReference&lt;Object&gt; weakBean = new WeakReference&lt;Object&gt;(new Object());</span></span></code></pre></div><p>如果一个对象只有弱引用指向，即使系统内存充足，垃圾回收器也会立即回收它。</p><h4 id="案例-2" tabindex="-1">案例 <a class="header-anchor" href="#案例-2" aria-label="Permalink to &quot;案例&quot;">​</a></h4><p>JDK中有一种基于弱引用类型实现的HashMap——WeakHashMap。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class WeakHashMap&lt;K, V&gt; extends AbstractMap&lt;K, V&gt; implements Map&lt;K, V&gt; {</span></span>
<span class="line"><span>  //省略部分方法和属性</span></span>
<span class="line"><span>  private static class Entry&lt;K, V&gt; extends WeakReference&lt;Object&gt; implements Map.Entry&lt;K, V&gt; {</span></span>
<span class="line"><span>        V value;</span></span>
<span class="line"><span>        final int hash;</span></span>
<span class="line"><span>        Entry&lt;K, V&gt; next;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        Entry(Object var1, V var2, ReferenceQueue&lt;Object&gt; var3, int var4, Entry&lt;K, V&gt; var5) {</span></span>
<span class="line"><span>            super(var1, var3);</span></span>
<span class="line"><span>            this.value = var2;</span></span>
<span class="line"><span>            this.hash = var4;</span></span>
<span class="line"><span>            this.next = var5;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里面的Entry 就是一种WeakReference，即弱引用，也就是说，当WeakHashMap中的 key已经不再被使用的时候，Entry 因为是弱引用，那么就会被自动回收掉。</p><p>另外，为了避免内存泄漏，在 ThreadLocal 中也用到了弱引用：</p><p><a href="./article-5419a7d17e4450.html#va4DK">ThreadLocal为什么会导致内存泄漏？如何解决的？</a></p><h3 id="虚引用" tabindex="-1"><strong>虚引用</strong> <a class="header-anchor" href="#虚引用" aria-label="Permalink to &quot;**虚引用**&quot;">​</a></h3><p>虚引用是最弱的一种引用。虚引用的存在不会影响对象的生命周期，垃圾回收器在回收对象时不会考虑虚引用。虚引用是使用PhantomReference来创建对象的方式，</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>PhantomReference&lt;Object&gt; phantomRef = new PhantomReference&lt;&gt;(new Object(), referenceQueue);</span></span></code></pre></div><p>虚引用主要用于跟踪对象被回收的状态，并在对象被回收后进行一些后续处理（如清理本地资源等）。</p><p>虚引用通常与 <code>ReferenceQueue</code> 结合使用，管理清理逻辑。它在很多需要资源清理的场景中使用，比如文件句柄、数据库连接等。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.lang.ref.PhantomReference;</span></span>
<span class="line"><span>import java.lang.ref.ReferenceQueue;</span></span>
<span class="line"><span>import java.nio.ByteBuffer;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class PhantomReferenceExample {</span></span>
<span class="line"><span>    </span></span>
<span class="line"><span>    // 定义一个简单的资源管理类</span></span>
<span class="line"><span>    static class ResourceCleaner {</span></span>
<span class="line"><span>        private final ReferenceQueue&lt;ByteBuffer&gt; queue;</span></span>
<span class="line"><span>        private final PhantomReference&lt;ByteBuffer&gt; ref;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        public ResourceCleaner(ByteBuffer buffer) {</span></span>
<span class="line"><span>            // 创建一个 ReferenceQueue</span></span>
<span class="line"><span>            this.queue = new ReferenceQueue&lt;&gt;();</span></span>
<span class="line"><span>            // 创建一个虚引用并与 ReferenceQueue 关联</span></span>
<span class="line"><span>            this.ref = new PhantomReference&lt;&gt;(buffer, queue);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        public void cleanUp() {</span></span>
<span class="line"><span>            // 在某个时间点调用清理方法</span></span>
<span class="line"><span>            PhantomReference&lt;ByteBuffer&gt; polledRef = (PhantomReference&lt;ByteBuffer&gt;) queue.poll();</span></span>
<span class="line"><span>            if (polledRef != null) {</span></span>
<span class="line"><span>                // 进行资源释放操作</span></span>
<span class="line"><span>                System.out.println(&quot;Cleaning up resources...&quot;);</span></span>
<span class="line"><span>                // 释放与 ByteBuffer 相关的资源</span></span>
<span class="line"><span>                // 在这里可以进行额外的清理工作，如关闭文件句柄等</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        // 创建一个直接内存缓冲区</span></span>
<span class="line"><span>        ByteBuffer buffer = ByteBuffer.allocateDirect(1024);</span></span>
<span class="line"><span>        </span></span>
<span class="line"><span>        // 创建 ResourceCleaner 并传入缓冲区</span></span>
<span class="line"><span>        ResourceCleaner cleaner = new ResourceCleaner(buffer);</span></span>
<span class="line"><span>        </span></span>
<span class="line"><span>        // 断开对缓冲区的强引用</span></span>
<span class="line"><span>        buffer = null;</span></span>
<span class="line"><span>        </span></span>
<span class="line"><span>        // 手动触发垃圾回收（为了示例，实际使用中不建议如此操作）</span></span>
<span class="line"><span>        System.gc();</span></span>
<span class="line"><span>        </span></span>
<span class="line"><span>        // 调用清理方法，检查是否有虚引用已被回收并进行清理</span></span>
<span class="line"><span>        cleaner.cleanUp();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="对比" tabindex="-1">对比 <a class="header-anchor" href="#对比" aria-label="Permalink to &quot;对比&quot;">​</a></h3><table tabindex="0"><thead><tr><th style="text-align:left;"><strong>特性</strong></th><th style="text-align:left;"><strong>强引用</strong></th><th style="text-align:left;"><strong>软引用</strong></th><th style="text-align:left;"><strong>弱引用</strong></th><th><strong>虚引用</strong></th></tr></thead><tbody><tr><td style="text-align:left;">生命周期</td><td style="text-align:left;">最长</td><td style="text-align:left;">次于强引用</td><td style="text-align:left;">次于软引用</td><td>次于弱引用</td></tr><tr><td style="text-align:left;">OOM前被清理</td><td style="text-align:left;">否</td><td style="text-align:left;">是</td><td style="text-align:left;">是</td><td>是</td></tr><tr><td style="text-align:left;">GC前被清理</td><td style="text-align:left;">否</td><td style="text-align:left;">否</td><td style="text-align:left;">是</td><td>是</td></tr></tbody></table><h3 id="" tabindex="-1"><a class="header-anchor" href="#" aria-label="Permalink to &quot;&quot;">​</a></h3>`,37)])])}const f=n(p,[["render",l]]);export{u as __pageData,f as default};
