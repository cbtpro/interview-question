import{_ as a,o as n,c as e,a7 as l}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"Redisson的lock和tryLock有什么区别？","description":"","frontmatter":{"title":"Redisson的lock和tryLock有什么区别？","tags":["Redis"]},"headers":[],"relativePath":"posts/article-a2484b5ab94475.md","filePath":"posts/article-a2484b5ab94475.md"}'),p={name:"posts/article-a2484b5ab94475.md"};function i(t,s,c,o,r,d){return n(),e("div",null,[...s[0]||(s[0]=[l(`<h1 id="redisson的lock和trylock有什么区别" tabindex="-1">Redisson的lock和tryLock有什么区别？ <a class="header-anchor" href="#redisson的lock和trylock有什么区别" aria-label="Permalink to &quot;Redisson的lock和tryLock有什么区别？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>当我们在使用Redisson实现分布式锁的时候，会经常用到lock和tryLock两个方法，那么他们有啥区别吗？</p><p>先来看看代码中是如何解释这两个方法的：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> * Tries to acquire the lock with defined &lt;code&gt;leaseTime&lt;/code&gt;.</span></span>
<span class="line"><span> * Waits up to defined &lt;code&gt;waitTime&lt;/code&gt; if necessary until the lock became available.</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> * Lock will be released automatically after defined &lt;code&gt;leaseTime&lt;/code&gt; interval.</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> * @param waitTime the maximum time to acquire the lock</span></span>
<span class="line"><span> * @param leaseTime lease time</span></span>
<span class="line"><span> * @param unit time unit</span></span>
<span class="line"><span> * @return &lt;code&gt;true&lt;/code&gt; if lock is successfully acquired,</span></span>
<span class="line"><span> *          otherwise &lt;code&gt;false&lt;/code&gt; if lock is already set.</span></span>
<span class="line"><span> * @throws InterruptedException - if the thread is interrupted</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>boolean tryLock(long waitTime, long leaseTime, TimeUnit unit) throws InterruptedException;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span> * Acquires the lock with defined &lt;code&gt;leaseTime&lt;/code&gt;.</span></span>
<span class="line"><span> * Waits if necessary until lock became available.</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> * Lock will be released automatically after defined &lt;code&gt;leaseTime&lt;/code&gt; interval.</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> * @param leaseTime the maximum time to hold the lock after it&#39;s acquisition,</span></span>
<span class="line"><span> *        if it hasn&#39;t already been released by invoking &lt;code&gt;unlock&lt;/code&gt;.</span></span>
<span class="line"><span> *        If leaseTime is -1, hold the lock until explicitly unlocked.</span></span>
<span class="line"><span> * @param unit the time unit</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>void lock(long leaseTime, TimeUnit unit);</span></span></code></pre></div><p>这两个方法声明和注释上，主要由以下3个区别：</p><ul><li>tryLock <ul><li>Tries to acquire the lock with defined leaseTime</li><li>Waits up to defined waitTime if necessary until the lock became available.</li><li>返回值为boolean</li></ul></li><li>lock <ul><li>Acquires the lock with defined leaseTime</li><li>Waits if necessary until lock became available.</li><li>返回值为void</li></ul></li></ul><p>这其实已经把这个两个方法的区别描述的很清楚了。</p><p>那么，介绍一下就是<strong>tryLock是尝试获取锁，如果能获取到直接返回true，如果无法获取到锁，他会按照我们指定的waitTime进行阻塞，在这个时间段内他还会再尝试获取锁。如果超过这个时间还没获取到则返回false。如果我们没有指定waitTime，那么他就在未获取到锁的时候，就直接返回false了。</strong></p><hr><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>RLock lock = redisson.getLock(&quot;myLock&quot;);</span></span>
<span class="line"><span>boolean isLocked = lock.tryLock(); // 非阻塞方法，立即返回获取结果</span></span>
<span class="line"><span>if (isLocked) {</span></span>
<span class="line"><span>    try {</span></span>
<span class="line"><span>        // 执行临界区代码</span></span>
<span class="line"><span>    } finally {</span></span>
<span class="line"><span>        lock.unlock();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>} else {</span></span>
<span class="line"><span>    // 获取锁失败，处理逻辑</span></span>
<span class="line"><span>}</span></span></code></pre></div><hr><p><strong>lock的原理是以阻塞的方式去获取锁，如果获取锁失败会一直等待，直到获取成功。</strong></p><hr><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>RLock lock = redisson.getLock(&quot;myLock&quot;);</span></span>
<span class="line"><span>lock.lock(); // 阻塞方法，直到获取到锁</span></span>
<span class="line"><span>try {</span></span>
<span class="line"><span>    // 执行代码</span></span>
<span class="line"><span>} finally {</span></span>
<span class="line"><span>    lock.unlock();</span></span>
<span class="line"><span>}</span></span></code></pre></div><hr><p><strong>所以，我们可以认为，lock实现的是一个阻塞锁，而tryLock实现的是一个非阻塞锁（在没有指定waitTime的情况下）。</strong></p>`,17)])])}const h=a(p,[["render",i]]);export{u as __pageData,h as default};
