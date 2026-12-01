import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"如何实现缓存的预热？","description":"","frontmatter":{"title":"如何实现缓存的预热？","tags":["场景题"]},"headers":[],"relativePath":"posts/article-ce34f4b2f27668.md","filePath":"posts/article-ce34f4b2f27668.md"}'),i={name:"posts/article-ce34f4b2f27668.md"};function l(t,a,c,r,o,d){return s(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="如何实现缓存的预热" tabindex="-1">如何实现缓存的预热？ <a class="header-anchor" href="#如何实现缓存的预热" aria-label="Permalink to &quot;如何实现缓存的预热？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>缓存预热是在系统启动或者在业务高峰期之前，将一些数据加载到缓存中，以提高系统的性能和响应速度。</p><p>一般来说，我们在进行缓存预热的时候，有以下几种方案：</p><h3 id="启动过程中预热" tabindex="-1">启动过程中预热 <a class="header-anchor" href="#启动过程中预热" aria-label="Permalink to &quot;启动过程中预热&quot;">​</a></h3><p>比较常见的一种实现方式就是在系统启动的时候预热，这种方式一般对于本地缓存十分常见，因为本地缓存本身就是基于JVM内存的，当应用重启时，本地缓存就会被清空，而在应用启动之后，就需要把本地缓存的内容预热好。这样才能起到缓存的效果。</p><p>那么，一种有效的方式就是基于Spring来实现。在Spring应用程序启动时，可以通过监听应用启动事件，或者在应用的初始化阶段，将需要缓存的数据加载到缓存中。这可以通过在启动时调用相关服务或者数据访问层的方法来实现。</p><p>Spring其实提供了一系列事件及扩展点，可以让我们在他的生命周期的各个阶段做我们想做的事情。如基于ApplicationReadyEvent、CommandLineRunner、InitializingBean、@PostConstruct等。</p><p><a href="./article-e469b66dbd88cc.html">如何在Spring启动过程中做缓存预热</a></p><h3 id="定时任务" tabindex="-1"><strong>定时任务</strong> <a class="header-anchor" href="#定时任务" aria-label="Permalink to &quot;**定时任务**&quot;">​</a></h3><p>在启动过程中预热有一个问题，那就是一旦启动之后，如果需要预热新的数据，或者需要修改数据，就不支持了，那么，在应用的运行过程中，我们也是可以通过定时任务来实现缓存的更新预热的。</p><p>我们通常依赖这种方式来确保缓存中的数据是最新的，避免因为业务数据的变化而导致缓存数据过时。</p><p>在Spring中，想要实现一个定时任务也挺简单的，基于@Scheduled就可以轻易实现</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Scheduled(cron = &quot;0 0 1 * * ?&quot;) // 每天凌晨1点执行</span></span>
<span class="line"><span>public void scheduledCachePreload() {</span></span>
<span class="line"><span>    // 执行缓存预热逻辑</span></span>
<span class="line"><span>    // ...</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="用时加载" tabindex="-1">用时加载 <a class="header-anchor" href="#用时加载" aria-label="Permalink to &quot;用时加载&quot;">​</a></h3><p>就像Redis可以基于用户的查询来进行延迟删除key一样 ，我们也可以基于用户的查询进行延迟的更新缓存。</p><p>也就是说，在用户请求到来时，根据用户的访问模式和业务需求，动态地将数据加载到缓存中。这种方式更加灵活，可以根据实际需求选择性地预热缓存。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public Data fetchData(String key) {</span></span>
<span class="line"><span>    // 先检查缓存中是否存在数据</span></span>
<span class="line"><span>    Data cachedData = cache.get(key);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    if (cachedData == null) {</span></span>
<span class="line"><span>        // 如果缓存中不存在，根据业务需求加载数据到缓存中</span></span>
<span class="line"><span>        // ...</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    return cachedData;</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="缓存加载器" tabindex="-1">缓存加载器 <a class="header-anchor" href="#缓存加载器" aria-label="Permalink to &quot;缓存加载器&quot;">​</a></h3><p>一些缓存框架提供了缓存加载器的机制，可以在缓存中不存在数据时，自动调用加载器加载数据到缓存中。这样可以简化缓存预热的逻辑。如Caffeine中就有这样的功能：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import com.github.benmanes.caffeine.cache.Caffeine;</span></span>
<span class="line"><span>import com.github.benmanes.caffeine.cache.LoadingCache;</span></span>
<span class="line"><span>import org.springframework.stereotype.Service;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import java.util.concurrent.TimeUnit;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Service</span></span>
<span class="line"><span>public class MyCacheService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private final LoadingCache&lt;String, String&gt; cache;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public MyCacheService() {</span></span>
<span class="line"><span>        this.cache = Caffeine.newBuilder()</span></span>
<span class="line"><span>                .refreshAfterWrite(1, TimeUnit.MINUTES)  // 配置自动刷新，1分钟刷新一次</span></span>
<span class="line"><span>                .build(key -&gt; loadDataFromSource(key));  // 使用加载器加载数据</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String getValue(String key) {</span></span>
<span class="line"><span>        return cache.get(key);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private String loadDataFromSource(String key) {</span></span>
<span class="line"><span>        // 从数据源加载数据的逻辑</span></span>
<span class="line"><span>        // 这里只是一个示例，实际应用中可能是从数据库、外部服务等获取数据</span></span>
<span class="line"><span>        System.out.println(&quot;Loading data for key: &quot; + key);</span></span>
<span class="line"><span>        return &quot;Value for &quot; + key;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在上面的例子中，我们使用 Caffeine.newBuilder().refreshAfterWrite(1, TimeUnit.MINUTES) 配置了缓存的自动刷新机制，即每个缓存项在写入后的1分钟内，如果有读请求，Caffeine 会自动触发数据的刷新。</p><p>loadDataFromSource 方法是用于加载数据的自定义方法。你可以在这个方法中实现从数据源（例如数据库、外部服务）加载数据的逻辑。</p>`,23)])])}const f=n(i,[["render",l]]);export{u as __pageData,f as default};
