import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"什么是守护线程，和普通线程有什么区别？","description":"","frontmatter":{"title":"什么是守护线程，和普通线程有什么区别？","tags":["Java并发"]},"headers":[],"relativePath":"posts/article-1a157d718a6054.md","filePath":"posts/article-1a157d718a6054.md"}'),l={name:"posts/article-1a157d718a6054.md"};function i(t,a,c,d,r,o){return s(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="什么是守护线程-和普通线程有什么区别" tabindex="-1">什么是守护线程，和普通线程有什么区别？ <a class="header-anchor" href="#什么是守护线程-和普通线程有什么区别" aria-label="Permalink to &quot;什么是守护线程，和普通线程有什么区别？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>在Java中有两类线程：User Thread(用户线程)、Daemon Thread(守护线程) 。用户线程一般用于执行用户级任务，而守护线程也就是“后台线程”，一般用来执行后台任务，守护线程最典型的应用就是GC(垃圾回收器)。</p><p>这两种线程其实是没有什么区别的，唯一的区别就是Java虚拟机在所有&lt;用户线程&gt;都结束后就会退出，而不会等&lt;守护线程&gt;执行完。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="创建守护线程" tabindex="-1">创建守护线程 <a class="header-anchor" href="#创建守护线程" aria-label="Permalink to &quot;创建守护线程&quot;">​</a></h2><p>我们可以通过使用setDaemon()方法通过传递true作为参数，使线程成为一个守护线程。我们必须在启动线程之前调用一个线程的setDaemon()方法。否则，就会抛出一个java.lang.IllegalThreadStateException。</p><p>可以使用isDaemon()方法来检查线程是否是守护线程。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span>*/</span></span>
<span class="line"><span>public class Main {</span></span>
<span class="line"><span>  public static void main(String[] args) {</span></span>
<span class="line"><span>    Thread t1 = new Thread();</span></span>
<span class="line"><span>    System.out.println(t1.isDaemon());</span></span>
<span class="line"><span>    t1.setDaemon(true);</span></span>
<span class="line"><span>    System.out.println(t1.isDaemon());</span></span>
<span class="line"><span>    t1.start();</span></span>
<span class="line"><span>    t1.setDaemon(false);</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上代码输出结果：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>false</span></span>
<span class="line"><span>true</span></span>
<span class="line"><span>Exception in thread &quot;main&quot; java.lang.IllegalThreadStateException</span></span>
<span class="line"><span>at java.lang.Thread.setDaemon(Thread.java:1359)</span></span>
<span class="line"><span>at com.example.Main.main(Main.java:16)</span></span></code></pre></div><p>我们提到，当JVM中只剩下守护线程的时候，JVM就会退出，那么写一段代码测试下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span>*/</span></span>
<span class="line"><span>public class Main {</span></span>
<span class="line"><span>  public static void main(String[] args) {</span></span>
<span class="line"><span>    Thread childThread = new Thread(new Runnable() {</span></span>
<span class="line"><span>      @Override</span></span>
<span class="line"><span>      public void run() {</span></span>
<span class="line"><span>        while (true) {</span></span>
<span class="line"><span>          System.out.println(&quot;I&#39;m child thread..&quot;);</span></span>
<span class="line"><span>            try {</span></span>
<span class="line"><span>              TimeUnit.MILLISECONDS.sleep(1000);</span></span>
<span class="line"><span>            } catch (InterruptedException e) {</span></span>
<span class="line"><span>           	 e.printStackTrace();</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>          }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>      });</span></span>
<span class="line"><span>    childThread.start();</span></span>
<span class="line"><span>    System.out.println(&quot;I&#39;m main thread...&quot;);</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上代码中，我们在Main线程中开启了一个子线程，在并没有显示将其设置为守护线程的情况下，他是一个用户线程，代码比较好理解，就是子线程处于一个while(true)循环中，每隔一秒打印一次I&#39;m child thread..</p><p>输出结果为：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>I&#39;m main thread...</span></span>
<span class="line"><span>I&#39;m child thread..</span></span>
<span class="line"><span>I&#39;m child thread..</span></span>
<span class="line"><span>.....</span></span>
<span class="line"><span>I&#39;m child thread..</span></span>
<span class="line"><span>I&#39;m child thread..</span></span></code></pre></div><p>我们再把子线程设置成守护线程，重新运行以上代码。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span>*/</span></span>
<span class="line"><span>public class Main {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>    Thread childThread = new Thread(new Runnable() {</span></span>
<span class="line"><span>      @Override</span></span>
<span class="line"><span>      public void run() {</span></span>
<span class="line"><span>        while (true) {</span></span>
<span class="line"><span>        	System.out.println(&quot;I&#39;m child thread..&quot;);</span></span>
<span class="line"><span>          try {</span></span>
<span class="line"><span>        	  TimeUnit.MILLISECONDS.sleep(1000);</span></span>
<span class="line"><span>          } catch (InterruptedException e) {</span></span>
<span class="line"><span>         	 e.printStackTrace();</span></span>
<span class="line"><span>          }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span>    });</span></span>
<span class="line"><span>    childThread.setDaemon(true);</span></span>
<span class="line"><span>    childThread.start();</span></span>
<span class="line"><span>    System.out.println(&quot;I&#39;m main thread...&quot;);</span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上代码，我们通过childThread.setDaemon(true);把子线程设置成守护线程，然后运行，得到以下结果：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>I&#39;m main thread...</span></span>
<span class="line"><span>I&#39;m child thread..</span></span></code></pre></div><p>子线程只打印了一次，也就是，在main线程执行结束后，由于子线程是一个守护线程，JVM就会直接退出了。</p><p>值得注意的是，在Daemon线程中产生的新线程也是Daemon的。</p>`,22)])])}const m=n(l,[["render",i]]);export{u as __pageData,m as default};
