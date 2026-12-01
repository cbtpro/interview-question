import{_ as s,o as n,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"父子线程之间怎么共享_传递数据？","description":"","frontmatter":{"title":"父子线程之间怎么共享_传递数据？","tags":["Java并发"]},"headers":[],"relativePath":"posts/article-61507587a37b3b.md","filePath":"posts/article-61507587a37b3b.md"}'),t={name:"posts/article-61507587a37b3b.md"};function l(i,a,r,h,d,c){return n(),e("div",null,[...a[0]||(a[0]=[p(`<h1 id="父子线程之间怎么共享-传递数据" tabindex="-1">父子线程之间怎么共享/传递数据？ <a class="header-anchor" href="#父子线程之间怎么共享-传递数据" aria-label="Permalink to &quot;父子线程之间怎么共享/传递数据？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>当我们在同一个线程中，想要共享变量的话，是可以直接使用ThreadLocal的，但是如果在父子线程之间，共享变量，ThreadLocal就不行了。</p><p>如以下代码，会抛出NPE：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static ThreadLocal&lt;Integer&gt; sharedData = new ThreadLocal&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>public static void main(String[] args) {</span></span>
<span class="line"><span>    sharedData.set(0);</span></span>
<span class="line"><span>    MyThread thread = new MyThread();</span></span>
<span class="line"><span>    thread.start();</span></span>
<span class="line"><span>    sharedData.set(sharedData.get() + 1);</span></span>
<span class="line"><span>    System.out.println(&quot;sharedData in main thread: &quot; + sharedData.get());</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>static class MyThread extends Thread {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void run() {</span></span>
<span class="line"><span>        System.out.println(&quot;sharedData in child thread: &quot; + sharedData.get());</span></span>
<span class="line"><span>        sharedData.set(sharedData.get() + 1);</span></span>
<span class="line"><span>        System.out.println(&quot;sharedData in child thread after increment: &quot; + sharedData.get());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>输出结果：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>sharedData in child thread: null</span></span>
<span class="line"><span>sharedData in main thread: 1</span></span>
<span class="line"><span>Exception in thread &quot;Thread-0&quot; java.lang.NullPointerException</span></span>
<span class="line"><span>	at com.example.java.bagu$MyThread.run(JavaBaguThreadLocalTest.java:30)</span></span></code></pre></div><p>因为ThreadLocal 变量是为每个线程提供了独立的副本，因此不同线程之间只能访问它们自己的副本。</p><p>那么，想要实现数据共享，主要有两个办法，第一个是自己传递，第二个是借助InheritableThreadLocal</p><h4 id="自己传递" tabindex="-1">自己传递 <a class="header-anchor" href="#自己传递" aria-label="Permalink to &quot;自己传递&quot;">​</a></h4><p>我们可以在子线程中创建一个成员变量，这样在主线程创建子线程的时候，可以给成员变量赋值，这样实现数据共享。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.util.concurrent.ConcurrentHashMap;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class SharedDataExample {</span></span>
<span class="line"><span>   public static void main(String[] args) {</span></span>
<span class="line"><span>      ConcurrentHashMap&lt;String, String&gt; sharedData = new ConcurrentHashMap&lt;String, String&gt;();</span></span>
<span class="line"><span>      MyThread thread = new MyThread(sharedData);</span></span>
<span class="line"><span>      thread.start();</span></span>
<span class="line"><span>      sharedData.put(&quot;key&quot;, &quot;value&quot;);</span></span>
<span class="line"><span>      System.out.println(&quot;sharedData in main thread: &quot; + sharedData.get(&quot;key&quot;));</span></span>
<span class="line"><span>   }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class MyThread extends Thread {</span></span>
<span class="line"><span>   ConcurrentHashMap&lt;String, String&gt; sharedData;</span></span>
<span class="line"><span>   public MyThread(ConcurrentHashMap&lt;String, String&gt; data) {</span></span>
<span class="line"><span>      this.sharedData = data;</span></span>
<span class="line"><span>   }</span></span>
<span class="line"><span>   public void run() {</span></span>
<span class="line"><span>      sharedData.put(&quot;key&quot;, &quot;new value&quot;);</span></span>
<span class="line"><span>      System.out.println(&quot;sharedData in child thread: &quot; + sharedData.get(&quot;key&quot;));</span></span>
<span class="line"><span>   }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>但是一定要考虑线程安全的问题。</p><p>输出结果：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>sharedData in child thread: new value</span></span>
<span class="line"><span>sharedData in main thread: new value</span></span></code></pre></div><p>这里注意一下，有可能得到的结果是</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">sharedData in main thread</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  value</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">sharedData in child thread</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> value</span></span></code></pre></div><p>因为如果主线程先执行完，那么就是这个结果。</p><h4 id="inheritablethreadlocal" tabindex="-1">InheritableThreadLocal <a class="header-anchor" href="#inheritablethreadlocal" aria-label="Permalink to &quot;InheritableThreadLocal&quot;">​</a></h4><p>与 ThreadLocal 不同，<strong>InheritableThreadLocal 可以在子线程中继承父线程中的值</strong>。在创建子线程时，子线程将复制父线程中的 InheritableThreadLocal 变量。</p><p>我们把开头的示例中ThreadLocal改成InheritableThreadLocal�就可以了：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>    public static InheritableThreadLocal&lt;Integer&gt; sharedData = new InheritableThreadLocal&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        sharedData.set(0);</span></span>
<span class="line"><span>        MyThread thread = new MyThread();</span></span>
<span class="line"><span>        thread.start();</span></span>
<span class="line"><span>        sharedData.set(sharedData.get() + 1);</span></span>
<span class="line"><span>        System.out.println(&quot;sharedData in main thread: &quot; + sharedData.get());</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    static class MyThread extends Thread {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        @Override</span></span>
<span class="line"><span>        public void run() {</span></span>
<span class="line"><span>            System.out.println(&quot;sharedData in child thread: &quot; + sharedData.get());</span></span>
<span class="line"><span>            sharedData.set(sharedData.get() + 1);</span></span>
<span class="line"><span>            System.out.println(&quot;sharedData in child thread after increment: &quot; + sharedData.get());</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span></code></pre></div><p>输出结果：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>sharedData in child thread: 0</span></span>
<span class="line"><span>sharedData in main thread: 1</span></span>
<span class="line"><span>sharedData in child thread after increment: 1</span></span></code></pre></div><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="inheritablethreadlocal的原理" tabindex="-1">InheritableThreadLocal的原理 <a class="header-anchor" href="#inheritablethreadlocal的原理" aria-label="Permalink to &quot;InheritableThreadLocal的原理&quot;">​</a></h2><p>当我们通过Thread的构造方法创建线程的时候，会调用到java.lang.Thread#init方法，这个方法中针对InheritableThreadLocal有一些特殊的处理：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>if (inheritThreadLocals &amp;&amp; parent.inheritableThreadLocals != null)</span></span>
<span class="line"><span>            this.inheritableThreadLocals =</span></span>
<span class="line"><span>                ThreadLocal.createInheritedMap(parent.inheritableThreadLocals);</span></span></code></pre></div><p>意思就是检查父线程中是否有inheritableThreadLocals，如果有，就把他复制到子线程的inheritableThreadLocals中！</p>`,29)])])}const g=s(t,[["render",l]]);export{u as __pageData,g as default};
