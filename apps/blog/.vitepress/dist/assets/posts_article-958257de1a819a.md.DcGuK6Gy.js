import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const l="/media/Java%E5%B9%B6%E5%8F%91/c5452caabfb5c4.png",i="/media/Java%E5%B9%B6%E5%8F%91/3ed272dd168ee3.png",b=JSON.parse('{"title":"公平锁和非公平锁的区别？","description":"","frontmatter":{"title":"公平锁和非公平锁的区别？","tags":["Java并发"]},"headers":[],"relativePath":"posts/article-958257de1a819a.md","filePath":"posts/article-958257de1a819a.md"}'),t={name:"posts/article-958257de1a819a.md"};function c(r,a,o,d,u,h){return s(),p("div",null,[...a[0]||(a[0]=[e('<h1 id="公平锁和非公平锁的区别" tabindex="-1">公平锁和非公平锁的区别？ <a class="header-anchor" href="#公平锁和非公平锁的区别" aria-label="Permalink to &quot;公平锁和非公平锁的区别？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><ul><li><strong>非公平锁</strong>：多个线程<strong>不按照申请锁的顺序</strong>去获得锁，而是直接去尝试获取锁，获取不到，再进入队列等待，如果能获取到，就直接获取到锁。</li></ul><p><img src="'+l+'" alt="1704529751249-a3586c92-9878-45da-ade4-7d79d2c3c3f5.png"></p><ul><li><strong>公平锁</strong>：多个线程<strong>按照申请锁的顺序</strong>去获得锁，所有线程都在队列里排队，这样就保证了队列中的第一个先得到锁。</li></ul><p><img src="'+i+`" alt="1704529865316-b41b30f0-7c48-4726-addf-1acb96077634.png"></p><p>两种锁分别适合不同的场景中，存在着各自的优缺点，<strong>对于公平锁来说，他的优点是所有的线程都能得到资源，不会饿死在队列中。但是他存在着吞吐量会下降很多，队列里面除了第一个线程，其他的线程都会阻塞，cpu唤醒阻塞线程的开销会很大的缺点。</strong></p><p>而<strong>对于非公平锁来说，他可以减少CPU唤醒线程的开销，整体的吞吐效率会高点，CPU也不必去唤醒所有线程，会减少唤起线程的数量。但是他可能会导致队列中排队的线程一直获取不到锁或者长时间获取不到锁，活活饿死的情况。</strong></p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><p>ReentrantLock 分为公平锁和非公平锁，可以通过构造方法来指定具体类型：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>//默认非公平锁</span></span>
<span class="line"><span>public ReentrantLock() {</span></span>
<span class="line"><span>	sync = new NonfairSync();</span></span>
<span class="line"><span>}</span></span></code></pre></div><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>//公平锁</span></span>
<span class="line"><span>public ReentrantLock(boolean fair) {</span></span>
<span class="line"><span>	sync = fair ? new FairSync() : new NonfairSync();</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>默认一般使用<strong>非公平锁</strong>，它的效率和吞吐量都比公平锁高的多。</p><h2 id="reentrantlock的非公平锁实现" tabindex="-1">reentrantLock的非公平锁实现 <a class="header-anchor" href="#reentrantlock的非公平锁实现" aria-label="Permalink to &quot;reentrantLock的非公平锁实现&quot;">​</a></h2><p>非公平锁的lock的核心逻辑在NonfairSync中，具体代码如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> * Sync object for non-fair locks</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>static final class NonfairSync extends Sync {</span></span>
<span class="line"><span>    private static final long serialVersionUID = 7316153563782823691L;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * Performs lock.  Try immediate barge, backing up to normal</span></span>
<span class="line"><span>     * acquire on failure.</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    final void lock() {</span></span>
<span class="line"><span>        if (compareAndSetState(0, 1))</span></span>
<span class="line"><span>            setExclusiveOwnerThread(Thread.currentThread());</span></span>
<span class="line"><span>        else</span></span>
<span class="line"><span>            acquire(1);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    protected final boolean tryAcquire(int acquires) {</span></span>
<span class="line"><span>        return nonfairTryAcquire(acquires);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p><a href="https://blog.csdn.net/weixin_39309402/article/details/106466843" target="_blank" rel="noreferrer"><br></a></p><p>从代码里可以看出，lock方法执行的时候会先用cas来判断当前锁是否有线程在占用，如果cas成功，也就是成功将1设到state上去了的话，那么当时锁是没有线程在占用的，那么最后会执行将当前线程设到AbstractOwnableSynchronizer中。</p><p>也就是说，在非公平锁中，如果有线程尝试获取锁的时候，不会直接排队，而是先通过CAS尝试获取锁，获取到了就直接用， 获取不到再排队。</p><h2 id="reentrantlock的公平锁实现" tabindex="-1">reentrantLock的公平锁实现 <a class="header-anchor" href="#reentrantlock的公平锁实现" aria-label="Permalink to &quot;reentrantLock的公平锁实现&quot;">​</a></h2><p>公平锁的lock的核心逻辑在FairSync中，具体代码如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span></span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span> * Sync object for fair locks</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>static final class FairSync extends Sync {</span></span>
<span class="line"><span>    private static final long serialVersionUID = -3000897897090466540L;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    final void lock() {</span></span>
<span class="line"><span>        acquire(1);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * Fair version of tryAcquire.  Don&#39;t grant access unless</span></span>
<span class="line"><span>     * recursive call or no waiters or is first.</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    protected final boolean tryAcquire(int acquires) {</span></span>
<span class="line"><span>        final Thread current = Thread.currentThread();</span></span>
<span class="line"><span>        int c = getState();</span></span>
<span class="line"><span>        if (c == 0) {</span></span>
<span class="line"><span>            if (!hasQueuedPredecessors() &amp;&amp;</span></span>
<span class="line"><span>                compareAndSetState(0, acquires)) {</span></span>
<span class="line"><span>                setExclusiveOwnerThread(current);</span></span>
<span class="line"><span>                return true;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        else if (current == getExclusiveOwnerThread()) {</span></span>
<span class="line"><span>            int nextc = c + acquires;</span></span>
<span class="line"><span>            if (nextc &lt; 0)</span></span>
<span class="line"><span>                throw new Error(&quot;Maximum lock count exceeded&quot;);</span></span>
<span class="line"><span>            setState(nextc);</span></span>
<span class="line"><span>            return true;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        return false;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>公平锁的lock方法在进行cas判断时多了一个<code>hasQueuedPredecessors</code>的判断，它会在AQS队列中没有线程的情况下才会申请锁，而不像非公平锁一样，非公平锁一来不管AQS里是否有排队的线程就直接申请锁。</p>`,23)])])}const f=n(t,[["render",c]]);export{b as __pageData,f as default};
