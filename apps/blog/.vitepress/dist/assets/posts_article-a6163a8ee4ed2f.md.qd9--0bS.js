import{_ as n,o as a,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"如何基于Redisson实现一个延迟队列","description":"","frontmatter":{"title":"如何基于Redisson实现一个延迟队列","tags":["Redis"]},"headers":[],"relativePath":"posts/article-a6163a8ee4ed2f.md","filePath":"posts/article-a6163a8ee4ed2f.md"}'),i={name:"posts/article-a6163a8ee4ed2f.md"};function l(t,s,o,r,d,c){return a(),e("div",null,[...s[0]||(s[0]=[p(`<h1 id="如何基于redisson实现一个延迟队列" tabindex="-1">如何基于Redisson实现一个延迟队列 <a class="header-anchor" href="#如何基于redisson实现一个延迟队列" aria-label="Permalink to &quot;如何基于Redisson实现一个延迟队列&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>Redisson中定义了分布式延迟队列<strong>RDelayedQueue</strong>，这是一种基于我们前面介绍过的zset结构实现的延时队列，它允许以指定的延迟时长将元素放到目标队列中。</p><p>其实就是在zset的基础上增加了一个基于内存的延迟队列。当我们要添加一个数据到延迟队列的时候，redisson会把数据+超时时间放到zset中，并且起一个延时任务，当任务到期的时候，再去zset中把数据取出来，返回给客户端使用。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;dependency&gt;</span></span>
<span class="line"><span>    &lt;groupId&gt;org.redisson&lt;/groupId&gt;</span></span>
<span class="line"><span>    &lt;artifactId&gt;redisson&lt;/artifactId&gt;</span></span>
<span class="line"><span>    &lt;version&gt;最新版&lt;/version&gt; </span></span>
<span class="line"><span>&lt;/dependency&gt;</span></span></code></pre></div><p>定义一个Redisson客户端：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span> /**</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class RedissonConfig {</span></span>
<span class="line"><span>    </span></span>
<span class="line"><span>    @Bean(destroyMethod=&quot;shutdown&quot;)</span></span>
<span class="line"><span>    public RedissonClient redisson() throws IOException {</span></span>
<span class="line"><span>        Config config = new Config();</span></span>
<span class="line"><span>		config.useSingleServer().setAddress(&quot;redis://127.0.0.1:6379&quot;);</span></span>
<span class="line"><span>		RedissonClient redisson = Redisson.create(config);</span></span>
<span class="line"><span>        return redisson;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>接下来，在想要使用延迟队列的地方做如下方式：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import org.redisson.api.RBlockingDeque;</span></span>
<span class="line"><span>import org.redisson.api.RDelayedQueue;</span></span>
<span class="line"><span>import org.redisson.api.RedissonClient;</span></span>
<span class="line"><span>import org.springframework.beans.factory.annotation.Autowired;</span></span>
<span class="line"><span>import org.springframework.stereotype.Component;</span></span>
<span class="line"><span>import java.time.LocalDateTime;</span></span>
<span class="line"><span>import java.time.format.DateTimeFormatter;</span></span>
<span class="line"><span>import java.util.concurrent.TimeUnit;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Component</span></span>
<span class="line"><span>public class RedissonOrderDelayQueue {</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    RedissonClient redisson;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void addTaskToDelayQueue(String orderId) {</span></span>
<span class="line"><span>      </span></span>
<span class="line"><span>        RBlockingDeque&lt;String&gt; blockingDeque = redisson.getBlockingDeque(&quot;orderQueue&quot;);</span></span>
<span class="line"><span>        RDelayedQueue&lt;String&gt; delayedQueue = redisson.getDelayedQueue(blockingDeque);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        System.out.println(LocalDateTime.now().format(DateTimeFormatter.ofPattern(&quot;yyyy-MM-dd HH:mm:ss&quot;)) + &quot;添加任务到延时队列里面&quot;);</span></span>
<span class="line"><span>        delayedQueue.offer(orderId, 3, TimeUnit.SECONDS);</span></span>
<span class="line"><span>        delayedQueue.offer(orderId, 6, TimeUnit.SECONDS);</span></span>
<span class="line"><span>        delayedQueue.offer(orderId, 9, TimeUnit.SECONDS);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>   public String getOrderFromDelayQueue() {</span></span>
<span class="line"><span>        RBlockingDeque&lt;String&gt; blockingDeque = redisson.getBlockingDeque(&quot;orderQueue&quot;);</span></span>
<span class="line"><span>        RDelayedQueue&lt;String&gt; delayedQueue = redisson.getDelayedQueue(blockingDeque);</span></span>
<span class="line"><span>        String orderId = blockingDeque.take();</span></span>
<span class="line"><span>        return orderId;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>使用offer方法将两条延迟消息添加到RDelayedQueue中，使用take方法从RQueue中获取消息，如果没有消息可用，该方法会阻塞等待，直到消息到达。</p><p>我们使用 RDelayedQueue 的 offer 方法将元素添加到延迟队列，并指定延迟的时间。当元素的延迟时间到达时，Redisson 会将元素从 RDelayedQueue 转移到关联的 RBlockingDeque 中。</p><p>使用 RBlockingDeque 的 take 方法从关联的 RBlockingDeque 中获取元素。这是一个阻塞操作，如果没有元素可用，它会等待直到有元素可用。</p><p>所以，为了从延迟队列中取出元素，使用 RBlockingDeque 的 take 方法，因为 Redisson 的 RDelayedQueue 实际上是通过转移元素到关联的 RBlockingDeque 来实现延迟队列的。</p>`,13)])])}const m=n(i,[["render",l]]);export{g as __pageData,m as default};
