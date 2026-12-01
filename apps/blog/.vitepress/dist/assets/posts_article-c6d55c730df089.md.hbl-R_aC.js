import{_ as s,o as a,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"什么是可重入锁，怎么实现可重入锁？","description":"","frontmatter":{"title":"什么是可重入锁，怎么实现可重入锁？","tags":["Java并发"]},"headers":[],"relativePath":"posts/article-c6d55c730df089.md","filePath":"posts/article-c6d55c730df089.md"}'),t={name:"posts/article-c6d55c730df089.md"};function l(i,n,c,o,r,d){return a(),e("div",null,[...n[0]||(n[0]=[p(`<h1 id="什么是可重入锁-怎么实现可重入锁" tabindex="-1">什么是可重入锁，怎么实现可重入锁？ <a class="header-anchor" href="#什么是可重入锁-怎么实现可重入锁" aria-label="Permalink to &quot;什么是可重入锁，怎么实现可重入锁？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>可重入锁是一种多线程同步机制，允许<strong>同一线程</strong>多次获取同一个锁而不会导致死锁。这意味着一个线程可以在持有锁的情况下再次请求并获得相同的锁，而不会被自己阻塞。可重入锁有助于避免死锁和提高代码的可维护性，因为它允许在一个线程中嵌套地调用锁定的方法。</p><p>如我们常用的synchronized和reentrantLock都是比较典型的可重入锁。也就是说，在一个线程调用synchronized方法的同时，可以在其方法体内部调用该对象另一个synchronized方法，也就是说一个线程得到一个对象锁后再次请求该对象锁。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class ReentrantLockTest {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        ReentrantLockTest reentrantLockTest = new ReentrantLockTest();</span></span>
<span class="line"><span>        reentrantLockTest.method1();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public synchronized void method1(){</span></span>
<span class="line"><span>        method2();</span></span>
<span class="line"><span>        System.out.println(&quot;invoke method1&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public synchronized void method2() {</span></span>
<span class="line"><span>        System.out.println(&quot;invoke method2&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>如以上代码，即可输出：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>invoke method2</span></span>
<span class="line"><span>invoke method1</span></span></code></pre></div><p>在可重入锁的实现上，一般是先要记录下来当前锁是归属于哪个线程的，然后再记录当前锁被重入了多少次。这样在加锁的时候判断是不是当前线程持有的锁，如果是则重入次数+1，否则重入失败。</p><p>在解锁时也同理，锁是当前线程加的，那就重入次数-1，直到等于0的时候，直接解锁。</p><p>以下就是reentrantLock的加锁代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>if (current == getExclusiveOwnerThread()) {</span></span>
<span class="line"><span>     int nextc = c + acquires;</span></span>
<span class="line"><span>     if (nextc &lt; 0)</span></span>
<span class="line"><span>     	throw new Error(&quot;Maximum lock count exceeded&quot;);</span></span>
<span class="line"><span>     setState(nextc);</span></span>
<span class="line"><span>     return true;</span></span>
<span class="line"><span> }</span></span></code></pre></div><p>以下就是reentrantLock的解锁代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>protected final boolean tryRelease(int releases) {</span></span>
<span class="line"><span>    int c = getState() - releases;</span></span>
<span class="line"><span>    if (Thread.currentThread() != getExclusiveOwnerThread())</span></span>
<span class="line"><span>        throw new IllegalMonitorStateException();</span></span>
<span class="line"><span>    boolean free = false;</span></span>
<span class="line"><span>    if (c == 0) {</span></span>
<span class="line"><span>        free = true;</span></span>
<span class="line"><span>        setExclusiveOwnerThread(null);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    setState(c);</span></span>
<span class="line"><span>    return free;</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,13)])])}const g=s(t,[["render",l]]);export{u as __pageData,g as default};
