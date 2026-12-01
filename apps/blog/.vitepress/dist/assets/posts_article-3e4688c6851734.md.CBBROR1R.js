import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const l="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/31a4366beef965.png",c="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/2395750eb22e9c.png",i="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/c46baf3edb80b8.png",t="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/ed21d02708a80c.png",m=JSON.parse('{"title":"死锁会导致CPU使用率升高吗？为什么？","description":"","frontmatter":{"title":"死锁会导致CPU使用率升高吗？为什么？","tags":["线上问题排查"]},"headers":[],"relativePath":"posts/article-3e4688c6851734.md","filePath":"posts/article-3e4688c6851734.md"}'),o={name:"posts/article-3e4688c6851734.md"};function r(d,a,h,g,u,b){return s(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="死锁会导致cpu使用率升高吗-为什么" tabindex="-1">死锁会导致CPU使用率升高吗？为什么？ <a class="header-anchor" href="#死锁会导致cpu使用率升高吗-为什么" aria-label="Permalink to &quot;死锁会导致CPU使用率升高吗？为什么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p><strong>死锁不会导致升高，甚至可能降低</strong>。因为死锁发生时，涉及的线程会在等待获取锁时被挂起，而不是处于忙碌等待状态。因此，这些线程不会占用CPU资源进行计算，但它们会保持在等待状态，直到死锁被解决。</p><p>Talk Is Cheap，Show Me The Code！！！</p><p>我们可以通过实验验证上面的结论，以下实验在8C16G的物理机上实现。内存total=15g，14g可用，因为有1g是因为Linux内核分配给SLAB了。</p><p>编写死锁代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Main {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        int threadCnt = 2000; //多创建一些线程观察CPU使用率更合理</span></span>
<span class="line"><span>        Object[] locks = new Object[threadCnt];</span></span>
<span class="line"><span>        for (int i = 0; i &lt; threadCnt; i++) { //初始化线程锁对象</span></span>
<span class="line"><span>            locks[i] = new Object();</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        for (int i = 0; i &lt; threadCnt; i++) {</span></span>
<span class="line"><span>            //为了产生死锁，我们需要一个线程抢占2把锁，以下代码控制创建时相邻2个线程分别拿到相同的锁</span></span>
<span class="line"><span>            if (i % 2 == 0) {  //确保前一个线程拿锁顺序：锁1-&gt;锁2</span></span>
<span class="line"><span>                new Thread(new DeadLockTest(locks[i], locks[i + 1])).start(); </span></span>
<span class="line"><span>            } else { //确保下一个线程拿锁顺序：锁2-&gt;锁1</span></span>
<span class="line"><span>                new Thread(new DeadLockTest(locks[i], locks[i - 1])).start(); </span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static class DeadLockTest implements Runnable {</span></span>
<span class="line"><span>        private final Object lock1;</span></span>
<span class="line"><span>        private final Object lock2;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        public DeadLockTest(Object lock1, Object lock2) {</span></span>
<span class="line"><span>            this.lock1 = lock1;</span></span>
<span class="line"><span>            this.lock2 = lock2;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        @Override</span></span>
<span class="line"><span>        public void run() {</span></span>
<span class="line"><span>            synchronized (lock1) {</span></span>
<span class="line"><span>                System.out.println(Thread.currentThread().getName() + &quot; get Lock:&quot; + lock1); //打印线程名抢到的锁</span></span>
<span class="line"><span>                try {</span></span>
<span class="line"><span>                    Thread.sleep(1);//休眠1毫秒保证别的线程有机会拿到下面依赖的锁</span></span>
<span class="line"><span>                } catch (InterruptedException e) {</span></span>
<span class="line"><span>                    Thread.currentThread().interrupt();</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>                System.out.println(Thread.currentThread().getName() + &quot; wait Lock:&quot; + lock2);//打印线程名要拿的锁</span></span>
<span class="line"><span>                synchronized (lock2) {//以下会由于拿锁顺序不正确，产生死锁</span></span>
<span class="line"><span>                    System.out.println(Thread.currentThread().getName() + &quot; get Lock:&quot; + lock2);//这里由于死锁不会打印出来</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>为了验证死锁线程会不会导致CPU使用率升高，我们需要弄许多线程死锁，这样才能模拟出线上环境业务线程多，并且因为业务代码错误导致的死锁，来观察对CPU的影响。<br> 运行前的CPU使用率</p><p><img src="`+l+'" alt="1706941762023-68c89cfa-7acc-4f1c-9cfc-af572c68d404.png"></p><p>运行后的CPU使用率</p><p><img src="'+c+'" alt="1706941762410-db42db30-00b4-4d76-b4a0-78f1f97bdb02.png"></p><p>从图中可以看到CPU使用率并没有明显升高，java进程占用的CPU非常低。</p><p><code>jstack -l</code></p><p><img src="'+i+`" alt="1706941762433-44e7ada9-1bd5-4874-8d85-e103f1c0a67f.png"></p><p>选一个Thread1查看一下线程状态：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>jps -l |grep -E &#39;[0-9].Main&#39; |awk &#39;{print $1}&#39; #拿到测试代码Java进程pid</span></span>
<span class="line"><span></span></span>
<span class="line"><span>jstack -l &lt;java进程pid&gt;|grep Thread1| awk -v FS=&#39;nid=| &#39; &#39;{print $9}&#39; |xargs printf &#39;%d\\n&#39; #提取死锁线程Thread1的线程pid</span></span>
<span class="line"><span></span></span>
<span class="line"><span>top -Hp &lt;java进程pid&gt; #查看线程状态</span></span></code></pre></div><p><img src="`+t+'" alt="1706941762473-f1816aff-10fc-4c15-bc04-f24afa6c32f2.png"></p><p>第一列为线程的pid，可以看到状态列为<code>S</code>，代表线程处在<code>sleeping</code>状态，因为拿不到锁让出CPU的使用权。<br> CPU使率用是统计online-cpu的任务，即任务状态为<code>running</code>的任务。所以印证了死锁不会导致CPU使用率升高的结论。之所以线上出现死锁使用率降低，是因为死锁后业务代码无法继续运行，导致使用率会降低。</p>',18)])])}const E=n(o,[["render",r]]);export{m as __pageData,E as default};
