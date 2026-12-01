import{_ as e,o as a,c as n,a7 as p}from"./chunks/framework.CawFhvtN.js";const h=JSON.parse('{"title":"如何用SETNX实现分布式锁？","description":"","frontmatter":{"title":"如何用SETNX实现分布式锁？","tags":["Redis"]},"headers":[],"relativePath":"posts/article-eee6a9ccdc239e.md","filePath":"posts/article-eee6a9ccdc239e.md"}'),t={name:"posts/article-eee6a9ccdc239e.md"};function l(i,s,o,r,c,d){return a(),n("div",null,[...s[0]||(s[0]=[p(`<h1 id="如何用setnx实现分布式锁" tabindex="-1">如何用SETNX实现分布式锁？ <a class="header-anchor" href="#如何用setnx实现分布式锁" aria-label="Permalink to &quot;如何用SETNX实现分布式锁？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>利用Redis的单线程特性，在多个Redis客户端同时通过SETNX命令尝试获取锁，如果返回1表示获取锁成功，否则表示获取锁失败。</p><blockquote><p>Redis Setnx（<strong>SET</strong> if <strong>N</strong>ot e<strong>X</strong>ists） 命令在指定的 key 不存在时，为 key 设置指定的值。设置成功，返回 1 。 设置失败，返回 0 。</p></blockquote><p>因为Redis的单线程机制，所以可以保证只会有一个客户端成功获取到锁，而其他客户端则会失败。如果获取锁成功，则设置一个过期时间，防止该客户端挂了之后一直持有该锁。客户端释放锁的时候，需要先判断该锁是否仍然属于该客户端，如果是，则通过DEL命令释放锁。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class RedisDistributedLock {</span></span>
<span class="line"><span>    private final JedisPool jedisPool;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public RedisDistributedLock(JedisPool jedisPool) {</span></span>
<span class="line"><span>        this.jedisPool = jedisPool;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public boolean tryLock(String lockKey, String requestId, int expireTime) {</span></span>
<span class="line"><span>        try (Jedis jedis = jedisPool.getResource()) {</span></span>
<span class="line"><span>            String result = jedis.set(lockKey, requestId, &quot;NX&quot;, &quot;PX&quot;, expireTime);</span></span>
<span class="line"><span>            return &quot;OK&quot;.equals(result);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public boolean unlock(String lockKey, String requestId) {</span></span>
<span class="line"><span>        try (Jedis jedis = jedisPool.getResource()) {</span></span>
<span class="line"><span>            String script = &quot;if redis.call(&#39;get&#39;, KEYS[1]) == ARGV[1] then return redis.call(&#39;del&#39;, KEYS[1]) else return 0 end&quot;;</span></span>
<span class="line"><span>            Object result = jedis.eval(script, Collections.singletonList(lockKey), Collections.singletonList(requestId));</span></span>
<span class="line"><span>            return Long.parseLong(result.toString()) == 1L;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>tryLock方法接收三个参数，分别是锁的键值lockKey、加锁的请求标识requestId和锁的过期时间expireTime。该方法会尝试使用Redis的set命令加锁，如果加锁成功则返回true，否则返回false。其中NX表示只在锁的键不存在时设置锁，PX表示锁的过期时间为expireTime毫秒。</p><blockquote><p>SETNX命令自身是不支持设置超时时间的，一般是结合EXPIRE一起使用，常见用法：</p><p>SETNX key value</p><p>EXPIRE key 10</p><p>或者:</p><p>SET key value EX 10 NX</p></blockquote><p>unlock方法接收两个参数，分别是锁的键值lockKey和加锁的请求标识requestId。该方法会执行一个Lua脚本，判断当前锁的值是否等于请求标识requestId，如果是则删除锁并返回true，否则返回false。该方法使用eval命令执行Lua脚本，传入锁的键值和请求标识两个参数，返回值是执行结果。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="优缺点" tabindex="-1">优缺点 <a class="header-anchor" href="#优缺点" aria-label="Permalink to &quot;优缺点&quot;">​</a></h2><p>优点</p><p>（1）实现简单：SETNX命令实现简单，易于理解和使用。</p><p>（2）性能较高：由于SETNX命令的执行原子性，保证了分布式锁的正确性，而且在Redis中，SETNX命令是单线程执行的，所以性能较高。</p><p>缺点</p><p>（1）锁无法续期：如果加锁方在加锁后的执行时间较长，而锁的超时时间设置的较短，可能导致锁被误释放。</p><p>（2）无法避免死锁：如果加锁方在加锁后未能及时解锁（也未设置超时时间），且该客户端崩溃，可能导致死锁。</p><p>（3）存在竞争：由于SETNX命令是对Key的操作，所以在高并发情况下，多个客户端之间仍可能存在竞争，从而影响性能。</p><p>（4）setnx不支持可重入，可以借助redission封装的能力实现可重入锁。</p><p>所以，想要一个更加完善的分布式锁，可以采用Redisson：</p><p><a href="./article-fd477d6269e033.html">如何用Redisson实现分布式锁？</a></p>`,21)])])}const k=e(t,[["render",l]]);export{h as __pageData,k as default};
