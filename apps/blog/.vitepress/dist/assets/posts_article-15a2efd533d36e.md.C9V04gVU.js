import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const l="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/e57068196e55b3.png",g=JSON.parse('{"title":"如何使用jstack分析死锁","description":"","frontmatter":{"title":"如何使用jstack分析死锁","tags":["线上问题排查"]},"headers":[],"relativePath":"posts/article-15a2efd533d36e.md","filePath":"posts/article-15a2efd533d36e.md"}'),t={name:"posts/article-15a2efd533d36e.md"};function c(i,a,o,d,r,u){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="如何使用jstack分析死锁" tabindex="-1">如何使用jstack分析死锁 <a class="header-anchor" href="#如何使用jstack分析死锁" aria-label="Permalink to &quot;如何使用jstack分析死锁&quot;">​</a></h1><p><a href="./article-3beeabbf81da6d.html">什么是死锁，如何解决？</a></p><p>先来写一段死锁的程序：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>package javaCommand;</span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>public class JStackDemo {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        Thread t1 = new Thread(new DeadLockclass(true));//建立一个线程</span></span>
<span class="line"><span>        Thread t2 = new Thread(new DeadLockclass(false));//建立另一个线程</span></span>
<span class="line"><span>        t1.start();//启动一个线程</span></span>
<span class="line"><span>        t2.start();//启动另一个线程</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span>class DeadLockclass implements Runnable {</span></span>
<span class="line"><span>    public boolean falg;// 控制线程</span></span>
<span class="line"><span>    DeadLockclass(boolean falg) {</span></span>
<span class="line"><span>        this.falg = falg;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    public void run() {</span></span>
<span class="line"><span>        /**</span></span>
<span class="line"><span>         * 如果falg的值为true则调用t1线程</span></span>
<span class="line"><span>         */</span></span>
<span class="line"><span>        if (falg) {</span></span>
<span class="line"><span>            while (true) {</span></span>
<span class="line"><span>                synchronized (Suo.o1) {</span></span>
<span class="line"><span>                    System.out.println(&quot;o1 &quot; + Thread.currentThread().getName());</span></span>
<span class="line"><span>                    synchronized (Suo.o2) {</span></span>
<span class="line"><span>                        System.out.println(&quot;o2 &quot; + Thread.currentThread().getName());</span></span>
<span class="line"><span>                    }</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        /**</span></span>
<span class="line"><span>         * 如果falg的值为false则调用t2线程</span></span>
<span class="line"><span>         */</span></span>
<span class="line"><span>        else {</span></span>
<span class="line"><span>            while (true) {</span></span>
<span class="line"><span>                synchronized (Suo.o2) {</span></span>
<span class="line"><span>                    System.out.println(&quot;o2 &quot; + Thread.currentThread().getName());</span></span>
<span class="line"><span>                    synchronized (Suo.o1) {</span></span>
<span class="line"><span>                        System.out.println(&quot;o1 &quot; + Thread.currentThread().getName());</span></span>
<span class="line"><span>                    }</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class Suo {</span></span>
<span class="line"><span>    static Object o1 = new Object();</span></span>
<span class="line"><span>    static Object o2 = new Object();</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>当我启动该程序时，我们看一下控制台：</p><p><img src="`+l+`" alt="1694948245009-c9d0bf3a-db0a-4c78-8ff0-afd4e114c2fe.png"></p><p>我们发现，程序只输出了两行内容，然后程序就不再打印其它的东西了，但是程序并没有停止。</p><p>这样就产生了死锁。 当线程1使用synchronized锁住了o1的同时，线程2也是用synchronized锁住了o2。当两个线程都执行完第一个打印任务的时候，线程1想锁住o2，线程2想锁住o1。但是，线程1当前锁着o1，线程2锁着o2。所以两个想成都无法继续执行下去，就造成了死锁。</p><p>然后，我们使用jstack来看一下线程堆栈信息：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Found one Java-level deadlock:</span></span>
<span class="line"><span>=============================</span></span>
<span class="line"><span>&quot;Thread-1&quot;:</span></span>
<span class="line"><span>  waiting to lock monitor 0x00007f0134003ae8 (object 0x00000007d6aa2c98, a java.lang.Object),</span></span>
<span class="line"><span>  which is held by &quot;Thread-0&quot;</span></span>
<span class="line"><span>&quot;Thread-0&quot;:</span></span>
<span class="line"><span>  waiting to lock monitor 0x00007f0134006168 (object 0x00000007d6aa2ca8, a java.lang.Object),</span></span>
<span class="line"><span>  which is held by &quot;Thread-1&quot;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Java stack information for the threads listed above:</span></span>
<span class="line"><span>===================================================</span></span>
<span class="line"><span>&quot;Thread-1&quot;:</span></span>
<span class="line"><span>    at javaCommand.DeadLockclass.run(JStackDemo.java:40)</span></span>
<span class="line"><span>    - waiting to lock &lt;0x00000007d6aa2c98&gt; (a java.lang.Object)</span></span>
<span class="line"><span>    - locked &lt;0x00000007d6aa2ca8&gt; (a java.lang.Object)</span></span>
<span class="line"><span>    at java.lang.Thread.run(Thread.java:745)</span></span>
<span class="line"><span>&quot;Thread-0&quot;:</span></span>
<span class="line"><span>    at javaCommand.DeadLockclass.run(JStackDemo.java:27)</span></span>
<span class="line"><span>    - waiting to lock &lt;0x00000007d6aa2ca8&gt; (a java.lang.Object)</span></span>
<span class="line"><span>    - locked &lt;0x00000007d6aa2c98&gt; (a java.lang.Object)</span></span>
<span class="line"><span>    at java.lang.Thread.run(Thread.java:745)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Found 1 deadlock.</span></span></code></pre></div><p>哈哈，堆栈写的很明显，它告诉我们 Found one Java-level deadlock，然后指出造成死锁的两个线程的内容。然后，又通过 Java stack information for the threads listed above来显示更详细的死锁的信息。 他说</p><blockquote><p>Thread-1在想要执行第40行的时候，当前锁住了资源&lt;0x00000007d6aa2ca8&gt;,但是他在等待资源&lt;0x00000007d6aa2c98&gt; Thread-0在想要执行第27行的时候，当前锁住了资源&lt;0x00000007d6aa2c98&gt;,但是他在等待资源&lt;0x00000007d6aa2ca8&gt; 由于这两个线程都持有资源，并且都需要对方的资源，所以造成了死锁。 原因我们找到了，就可以具体问题具体分析，解决这个死锁了。</p></blockquote>`,12)])])}const b=s(t,[["render",c]]);export{g as __pageData,b as default};
