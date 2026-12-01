import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const t="/media/IDEA/4acf8ac3e5abfe.jpeg",l="/media/IDEA/4957278249a78d.jpeg",i="/media/IDEA/7f7b769f639c2d.jpeg",m=JSON.parse('{"title":"如何对多线程进行Debug_","description":"","frontmatter":{"title":"如何对多线程进行Debug_","tags":["IDEA"]},"headers":[],"relativePath":"posts/article-3e359d4d83b70b.md","filePath":"posts/article-3e359d4d83b70b.md"}'),r={name:"posts/article-3e359d4d83b70b.md"};function d(c,a,o,h,u,b){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="如何对多线程进行debug" tabindex="-1">如何对多线程进行Debug? <a class="header-anchor" href="#如何对多线程进行debug" aria-label="Permalink to &quot;如何对多线程进行Debug?&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>在IDEA中有一个设置，那就是当我们在断点处单击鼠标右键就会弹出一个设置对话框，当我们把其中的All 修改为 Thread之后，尝试重新执行debug代码，每一个线程都会进入到断点当中了。就实现了对多线程进行debug</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="多线程debug示例" tabindex="-1">多线程Debug示例 <a class="header-anchor" href="#多线程debug示例" aria-label="Permalink to &quot;多线程Debug示例&quot;">​</a></h2><p>首先我们写一个多线程的例子，使用继承Runnable接口的方式定义多个线程，并启动执行。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>public class MultiThreadDebug {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        MyThread myThread = new MyThread();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        Thread thread1 = new Thread(myThread, &quot;thread 1&quot;);</span></span>
<span class="line"><span>        Thread thread2 = new Thread(myThread, &quot;thread 2&quot;);</span></span>
<span class="line"><span>        Thread thread3 = new Thread(myThread, &quot;thread 3&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        thread1.start();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        thread2.start();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        thread3.start();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class MyThread implements Runnable {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void run() {</span></span>
<span class="line"><span>        System.out.println(Thread.currentThread().getName() + &quot; running&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>我们尝试在代码中设置断点，并使用debug模式启动。</span></span></code></pre></div><p><img src="`+t+'" alt="16065562943648.jpg"></p><p>如题，程序启动后，会进入一个线程的断点中，我们尝试看一下当前是哪个线程：</p><p><img src="'+l+`" alt="16065563249582.jpg"></p><p>发现是thread 1进入了断点。接着，我们尝试让代码继续执行，代码就直接结束运行，并且控制台打印如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Connected to the target VM, address: &#39;127.0.0.1:55768&#39;, transport: &#39;socket&#39;</span></span>
<span class="line"><span>thread 3 running</span></span>
<span class="line"><span>Disconnected from the target VM, address: &#39;127.0.0.1:55768&#39;, transport: &#39;socket&#39;</span></span>
<span class="line"><span>thread 2 running</span></span>
<span class="line"><span>thread 1 running</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Process finished with exit code 0</span></span></code></pre></div><p>如果我们多次执行这个代码，就会发现，每一次打印的结果都不一样，三个线程的输出顺序是随机的，并且每一次debug只会进入到一个线程的执行。</p><p>每次执行结果随机是因为不一定哪个线程可以先获得CPU时间片。</p><p>那么，我们怎么才能让每一个线程的执行都能被debug呢？如何在多线程中进行debug排查问题呢？</p><p>其实，在IDEA中有一个设置，那就是当我们在断点处单击鼠标右键就会弹出一个设置对话框，当我们把其中的All 修改为 Thread之后，尝试重新执行debug代码。</p><p><img src="`+i+'" alt="16065565440571.jpg"></p><p>重新执行之后，就可以发现，每一个线程都会进入到断点当中了。</p>',18)])])}const _=s(r,[["render",d]]);export{m as __pageData,_ as default};
