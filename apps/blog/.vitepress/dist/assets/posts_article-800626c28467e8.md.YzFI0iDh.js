import{_ as s,o as a,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const t="/media/Redis/5c4d18cf7ae1f0.png",l="/media/Redis/6685c29209708c.png",m=JSON.parse('{"title":"Redisson如何保证解锁的线程一定是加锁的线程？","description":"","frontmatter":{"title":"Redisson如何保证解锁的线程一定是加锁的线程？","tags":["Redis"]},"headers":[],"relativePath":"posts/article-800626c28467e8.md","filePath":"posts/article-800626c28467e8.md"}'),i={name:"posts/article-800626c28467e8.md"};function o(c,n,d,r,u,h){return a(),e("div",null,[...n[0]||(n[0]=[p(`<h1 id="redisson如何保证解锁的线程一定是加锁的线程" tabindex="-1">Redisson如何保证解锁的线程一定是加锁的线程？ <a class="header-anchor" href="#redisson如何保证解锁的线程一定是加锁的线程" aria-label="Permalink to &quot;Redisson如何保证解锁的线程一定是加锁的线程？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>在分布式锁的实现中，有一个比较重要的问题就是误解锁的问题，如何有效的避免A线程加的锁被B线程给解锁是非常重要的。</p><p>Redisson作为一个分布式锁用的比较多的框架，他是如何实现的这个功能呢？我们通过源码来深入展开介绍一下。</p><p>以下是 lock 方法，也就是加锁的入口，</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Override</span></span>
<span class="line"><span>public void lock(long leaseTime, TimeUnit unit) {</span></span>
<span class="line"><span>    try {</span></span>
<span class="line"><span>        lock(leaseTime, unit, false);</span></span>
<span class="line"><span>    } catch (InterruptedException e) {</span></span>
<span class="line"><span>        throw new IllegalStateException();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里调用了一个<code>lock(long leaseTime, TimeUnit unit, boolean interruptibly) </code>方法，放方法的大致内容是：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>private void lock(long leaseTime, TimeUnit unit, boolean interruptibly) throws InterruptedException {</span></span>
<span class="line"><span>  long threadId = Thread.currentThread().getId();</span></span>
<span class="line"><span>  Long ttl = tryAcquire(-1, leaseTime, unit, threadId);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>�</p><p>我精简了一下，只保留了关键部分，也就是说，在方法中，获取了当前线程的threadId，然后把他传到了tryAcquire方法中进行加锁。</p><p>这个方法最终会调用到<code>tryLockInnerAsync(long waitTime, long leaseTime, TimeUnit unit, long threadId, RedisStrictCommand&amp;lt;T&gt; command)</code>这个方法。</p><p>这个方法的第四个参数就是刚刚我们获取的线程 ID，然后这个方法的内容是啥呢？</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;T&gt; RFuture&lt;T&gt; tryLockInnerAsync(long waitTime, long leaseTime, TimeUnit unit, long threadId, RedisStrictCommand&lt;T&gt; command) {</span></span>
<span class="line"><span>    return evalWriteAsync(getRawName(), LongCodec.INSTANCE, command,</span></span>
<span class="line"><span>            &quot;if ((redis.call(&#39;exists&#39;, KEYS[1]) == 0) &quot; +</span></span>
<span class="line"><span>                        &quot;or (redis.call(&#39;hexists&#39;, KEYS[1], ARGV[2]) == 1)) then &quot; +</span></span>
<span class="line"><span>                    &quot;redis.call(&#39;hincrby&#39;, KEYS[1], ARGV[2], 1); &quot; +</span></span>
<span class="line"><span>                    &quot;redis.call(&#39;pexpire&#39;, KEYS[1], ARGV[1]); &quot; +</span></span>
<span class="line"><span>                    &quot;return nil; &quot; +</span></span>
<span class="line"><span>                &quot;end; &quot; +</span></span>
<span class="line"><span>                &quot;return redis.call(&#39;pttl&#39;, KEYS[1]);&quot;,</span></span>
<span class="line"><span>            Collections.singletonList(getRawName()), unit.toMillis(leaseTime), getLockName(threadId));</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>�</p><p>这是一段 lua 脚本，这里使用线程 ID 调用getLockName方法得到了一个锁的name，然后把他传到 lua 脚本中进行执行。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>protected String getLockName(long threadId) {</span></span>
<span class="line"><span>    return id + &quot;:&quot; + threadId;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在 lua 脚本中，可以简单的认为他把线程 ID 传了进去，然后脚本中的<code>redis.call(&#39;hincrby&#39;, KEYS[1], ARGV[2], 1); </code>里面的<code>KEYS[1]</code>就是加锁的 key，而<code>ARGV[2]</code>就是我们的线程 id</p><p>hincrby 命令用于为哈希表中的字段值加上指定增量值语法如下：</p><blockquote><p>HINCRBY KEY_NAME FIELD_NAME INCR_BY_NUMBER</p></blockquote><p>比如以下是我加锁后的一个 redis 中存储的信息：</p><p><img src="`+t+'" alt="1724297169728-92e69b4a-899a-4f82-9329-152b8928936f.png"></p><p>可以看到，这里面的<code>376fe4aa-10ea-4e60-b8ed-a49082e92014:1</code>中的后半段&quot;1&quot;就是我的线程 ID，因为我在 debug，所以只有一个线程：</p><p><img src="'+l+`" alt="1724297252406-2dcb84ae-f0cf-4954-987a-885aa6d2b6fa.png"></p><p>那么也就是说<strong>Redisson 在加锁的时候，会把当前线程 ID 当作 hash结构中的 filed 进行存储下来。</strong></p><hr><p>那么，解锁的时候，是如何校验这个线程 id 的呢？解锁的方法如下：</p><hr><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Override</span></span>
<span class="line"><span>public void unlock() {</span></span>
<span class="line"><span>  try {</span></span>
<span class="line"><span>      get(unlockAsync(Thread.currentThread().getId()));</span></span>
<span class="line"><span>  } catch (RedisException e) {</span></span>
<span class="line"><span>      if (e.getCause() instanceof IllegalMonitorStateException) {</span></span>
<span class="line"><span>          throw (IllegalMonitorStateException) e.getCause();</span></span>
<span class="line"><span>      } else {</span></span>
<span class="line"><span>          throw e;</span></span>
<span class="line"><span>      }</span></span>
<span class="line"><span>  }</span></span></code></pre></div><p>可以看到，这里同样获取了一个线程 ID，然后传给了unlockAsync方法，最终调用到unlockAsync0方法：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>private RFuture&lt;Void&gt; unlockAsync0(long threadId) {</span></span>
<span class="line"><span>        CompletionStage&lt;Boolean&gt; future = unlockInnerAsync(threadId);</span></span>
<span class="line"><span>        CompletionStage&lt;Void&gt; f = future.handle((opStatus, e) -&gt; {</span></span>
<span class="line"><span>            cancelExpirationRenewal(threadId);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            if (e != null) {</span></span>
<span class="line"><span>                if (e instanceof CompletionException) {</span></span>
<span class="line"><span>                    throw (CompletionException) e;</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>                throw new CompletionException(e);</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            if (opStatus == null) {</span></span>
<span class="line"><span>                IllegalMonitorStateException cause = new IllegalMonitorStateException(&quot;attempt to unlock lock, not locked by current thread by node id: &quot;</span></span>
<span class="line"><span>                        + id + &quot; thread-id: &quot; + threadId);</span></span>
<span class="line"><span>                throw new CompletionException(cause);</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            return null;</span></span>
<span class="line"><span>        });</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        return new CompletableFutureWrapper&lt;&gt;(f);</span></span>
<span class="line"><span>    }</span></span></code></pre></div><p>然后继续看关键方法<code>unlockInnerAsync(threadId);</code>，不出意外，还是个 lua 脚本：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span> protected RFuture&lt;Boolean&gt; unlockInnerAsync(long threadId, String requestId, int timeout) {</span></span>
<span class="line"><span>    return evalWriteAsync(getRawName(), LongCodec.INSTANCE, RedisCommands.EVAL_BOOLEAN,</span></span>
<span class="line"><span>        &quot;local val = redis.call(&#39;get&#39;, KEYS[3]); &quot; +</span></span>
<span class="line"><span>              &quot;if val ~= false then &quot; +</span></span>
<span class="line"><span>                  &quot;return tonumber(val);&quot; +</span></span>
<span class="line"><span>              &quot;end; &quot; +</span></span>
<span class="line"><span></span></span>
<span class="line"><span>              &quot;if (redis.call(&#39;hexists&#39;, KEYS[1], ARGV[3]) == 0) then &quot; +</span></span>
<span class="line"><span>                  &quot;return nil;&quot; +</span></span>
<span class="line"><span>              &quot;end; &quot; +</span></span>
<span class="line"><span>              &quot;local counter = redis.call(&#39;hincrby&#39;, KEYS[1], ARGV[3], -1); &quot; +</span></span>
<span class="line"><span>              &quot;if (counter &gt; 0) then &quot; +</span></span>
<span class="line"><span>                  &quot;redis.call(&#39;pexpire&#39;, KEYS[1], ARGV[2]); &quot; +</span></span>
<span class="line"><span>                  &quot;redis.call(&#39;set&#39;, KEYS[3], 0, &#39;px&#39;, ARGV[5]); &quot; +</span></span>
<span class="line"><span>                  &quot;return 0; &quot; +</span></span>
<span class="line"><span>              &quot;else &quot; +</span></span>
<span class="line"><span>                  &quot;redis.call(&#39;del&#39;, KEYS[1]); &quot; +</span></span>
<span class="line"><span>                  &quot;redis.call(ARGV[4], KEYS[2], ARGV[1]); &quot; +</span></span>
<span class="line"><span>                  &quot;redis.call(&#39;set&#39;, KEYS[3], 1, &#39;px&#39;, ARGV[5]); &quot; +</span></span>
<span class="line"><span>                  &quot;return 1; &quot; +</span></span>
<span class="line"><span>              &quot;end; &quot;,</span></span>
<span class="line"><span>          Arrays.asList(getRawName(), getChannelName(), getUnlockLatchName(requestId)),</span></span>
<span class="line"><span>          LockPubSub.UNLOCK_MESSAGE, internalLockLeaseTime,</span></span>
<span class="line"><span>          getLockName(threadId), getSubscribeService().getPublishCommand(), timeout);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里同样是调用了getLockName(threadId)来获取一个 field 的名字，最终拿到的应该是和加锁时候一样的，因为线程 ID 相同，方法也是同一个，拿结果肯定也一样。</p><p>脚本中关键的是这句：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>if (redis.call(&#39;hexists&#39;, KEYS[1], ARGV[3]) == 0) then return nil;</span></span></code></pre></div><p>这里的KEYS[1]就是你加锁的 key，ARGV[3]就是我们传入的那个带着线程 ID 的 lockName，那这段代码其实是判断当前的 hash 结构中是否有一个 filed 为我们指定的线程 ID 一致的 k-v 对，如果没有，说明不是当前线程加的锁。那么就解锁失败。</p><p>如果有，则说明是当前线程加的锁，那么就可以进行解锁，执行后面的脚本就行了。</p><p>所以， 简单点说，就是 <strong>Redisson 的 unlock 方法在解锁时，会去判断当前线程 ID 是否存在于redis 的加锁的 hash 结构中，如果有则认为可以解锁，如果没有，则无法解锁。</strong></p><p>总结一下，就是<strong>加锁的时候把线程 id 存进去，解锁的时候再校验，一致就可以解，不一致就不能解。</strong></p><hr><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><p><a href="./article-dd3a31abe22168.html">watchdog解锁失败，会不会导致一直续期下去？</a></p>`,42)])])}const b=s(i,[["render",o]]);export{m as __pageData,b as default};
