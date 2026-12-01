import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"jstack命令的作用是什么？","description":"","frontmatter":{"title":"jstack命令的作用是什么？","tags":["其他"]},"headers":[],"relativePath":"posts/article-1aca9b0aa7ef6d.md","filePath":"posts/article-1aca9b0aa7ef6d.md"}'),l={name:"posts/article-1aca9b0aa7ef6d.md"};function t(i,a,c,o,r,d){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="jstack命令的作用是什么" tabindex="-1">jstack命令的作用是什么？ <a class="header-anchor" href="#jstack命令的作用是什么" aria-label="Permalink to &quot;jstack命令的作用是什么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>jstack用于生成java虚拟机当前时刻的线程快照。</p><blockquote><p>线程快照是当前java虚拟机内每一条线程正在执行的方法堆栈的集合</p></blockquote><p>生成线程快照的主要目的是定位线程出现长时间停顿的原因，如线程间死锁、死循环、请求外部资源导致的长时间等待等。</p><p>线程出现停顿的时候通过jstack来查看各个线程的调用堆栈，就可以知道没有响应的线程到底在后台做什么事情，或者等待什么资源。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="使用" tabindex="-1">使用 <a class="header-anchor" href="#使用" aria-label="Permalink to &quot;使用&quot;">​</a></h2><p>想要学习一个命令，先来看看帮助，使用jstack -help查看帮助：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>example@hos:~$ jstack -help</span></span>
<span class="line"><span>Usage:</span></span>
<span class="line"><span>    jstack [-l] &lt;pid&gt;</span></span>
<span class="line"><span>        (to connect to running process)</span></span>
<span class="line"><span>    jstack -F [-m] [-l] &lt;pid&gt;</span></span>
<span class="line"><span>        (to connect to a hung process)</span></span>
<span class="line"><span>    jstack [-m] [-l] &lt;executable&gt; &lt;core&gt;</span></span>
<span class="line"><span>        (to connect to a core file)</span></span>
<span class="line"><span>    jstack [-m] [-l] [server_id@]&lt;remote server IP or hostname&gt;</span></span>
<span class="line"><span>        (to connect to a remote debug server)</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Options:</span></span>
<span class="line"><span>    -F  to force a thread dump. Use when jstack &lt;pid&gt; does not respond (process is hung)</span></span>
<span class="line"><span>    -m  to print both java and native frames (mixed mode)</span></span>
<span class="line"><span>    -l  long listing. Prints additional information about locks</span></span>
<span class="line"><span>    -h or -help to print this help message</span></span></code></pre></div><p>-F当’jstack [-l] pid’没有响应的时候强制打印栈信息 -l长列表. 打印关于锁的附加信息,例如属于java.util.concurrent的ownable synchronizers列表. -m打印java和native c/c++框架的所有栈信息. -h | -help打印帮助信息 pid 需要被打印配置信息的java进程id,可以用jps查询.</p><p>首先，我们分析这么一段程序的线程情况：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>public class JStackDemo1 {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        while (true) {</span></span>
<span class="line"><span>            //Do Nothing</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>先是用jps查看进程号：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>example@hos:~$ jps</span></span>
<span class="line"><span>29788 JStackDemo1</span></span>
<span class="line"><span>29834 Jps</span></span>
<span class="line"><span>22385 org.eclipse.equinox.launcher_1.3.0.v20130327-1440.jar</span></span></code></pre></div><p>然后使用jstack 查看堆栈信息：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>example@hos:~$ jstack 29788</span></span>
<span class="line"><span>2015-04-17 23:47:31</span></span>
<span class="line"><span>...此处省略若干内容...</span></span>
<span class="line"><span>&quot;main&quot; prio=10 tid=0x00007f197800a000 nid=0x7462 runnable [0x00007f197f7e1000]</span></span>
<span class="line"><span>   java.lang.Thread.State: RUNNABLE</span></span>
<span class="line"><span>    at javaCommand.JStackDemo1.main(JStackDemo1.java:7)</span></span></code></pre></div><p>我们可以从这段堆栈信息中看出什么来呢？我们可以看到，当前一共有一条用户级别线程,线程处于runnable状态，执行到JStackDemo1.java的第七行。 看下面代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>public class JStackDemo1 {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        Thread thread = new Thread(new Thread1());</span></span>
<span class="line"><span>        thread.start();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span>class Thread1 implements Runnable{</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void run() {</span></span>
<span class="line"><span>        while(true){</span></span>
<span class="line"><span>            System.out.println(1);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>线程堆栈信息如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&quot;Reference Handler&quot; daemon prio=10 tid=0x00007fbbcc06e000 nid=0x286c in Object.wait() [0x00007fbbc8dfc000]</span></span>
<span class="line"><span>   java.lang.Thread.State: WAITING (on object monitor)</span></span>
<span class="line"><span>    at java.lang.Object.wait(Native Method)</span></span>
<span class="line"><span>    - waiting on &lt;0x0000000783e066e0&gt; (a java.lang.ref.Reference$Lock)</span></span>
<span class="line"><span>    at java.lang.Object.wait(Object.java:503)</span></span>
<span class="line"><span>    at java.lang.ref.Reference$ReferenceHandler.run(Reference.java:133)</span></span>
<span class="line"><span>    - locked &lt;0x0000000783e066e0&gt; (a java.lang.ref.Reference$Lock)</span></span></code></pre></div><p>我们能看到：</p><blockquote><p>线程的状态： WAITING 线程的调用栈 线程的当前锁住的资源： &lt;0x0000000783e066e0&gt; 线程当前等待的资源：&lt;0x0000000783e066e0&gt;</p></blockquote><p>为什么同时锁住的等待同一个资源：</p><blockquote><p>线程的执行中，先获得了这个对象的 Monitor（对应于 locked &lt;0x0000000783e066e0&gt;）。当执行到 obj.wait(), 线程即放弃了 Monitor的所有权，进入 “wait set”队列（对应于 waiting on &lt;0x0000000783e066e0&gt; ）。</p></blockquote>`,25)])])}const g=s(l,[["render",t]]);export{u as __pageData,g as default};
