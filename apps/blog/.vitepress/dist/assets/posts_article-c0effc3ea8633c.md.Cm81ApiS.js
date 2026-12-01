import{_ as i,o as a,c as n,a7 as t}from"./chunks/framework.CawFhvtN.js";const d=JSON.parse('{"title":"为了防止接口被恶意调用，设计API秘钥方式提升接口安全性，并通过滑动窗口粗实现接口调用限流。","description":"","frontmatter":{"title":"为了防止接口被恶意调用，设计API秘钥方式提升接口安全性，并通过滑动窗口粗实现接口调用限流。","tags":["项目难点&亮点"]},"headers":[],"relativePath":"posts/article-c0effc3ea8633c.md","filePath":"posts/article-c0effc3ea8633c.md"}'),e={name:"posts/article-c0effc3ea8633c.md"};function l(p,s,h,E,r,k){return a(),n("div",null,[...s[0]||(s[0]=[t(`<h1 id="为了防止接口被恶意调用-设计api秘钥方式提升接口安全性-并通过滑动窗口粗实现接口调用限流。" tabindex="-1">为了防止接口被恶意调用，设计API秘钥方式提升接口安全性，并通过滑动窗口粗实现接口调用限流。 <a class="header-anchor" href="#为了防止接口被恶意调用-设计api秘钥方式提升接口安全性-并通过滑动窗口粗实现接口调用限流。" aria-label="Permalink to &quot;为了防止接口被恶意调用，设计API秘钥方式提升接口安全性，并通过滑动窗口粗实现接口调用限流。&quot;">​</a></h1><h3 id="背景" tabindex="-1">背景 <a class="header-anchor" href="#背景" aria-label="Permalink to &quot;背景&quot;">​</a></h3><p>在一个典型的业务场景中，我们提供了一个API ，被用来允许外部或内部客户端调用。这些 API 可能会暴露敏感数据或业务逻辑，因此需要确保只有授权的用户才能访问。同时，为了防止系统过载，需要对 API 调用进行限制。</p><h3 id="技术选型" tabindex="-1">技术选型 <a class="header-anchor" href="#技术选型" aria-label="Permalink to &quot;技术选型&quot;">​</a></h3><ol><li><strong>API 认证</strong>：使用 API 密钥或 OAuth 令牌。</li><li><strong>API 限流</strong>：使用滑动窗口算法实现限流。</li><li><strong>限流存储</strong>：使用 Redis 作为存储和计算滑动窗口的工具。</li></ol><h3 id="具体实现" tabindex="-1">具体实现 <a class="header-anchor" href="#具体实现" aria-label="Permalink to &quot;具体实现&quot;">​</a></h3><h4 id="api-认证" tabindex="-1">API 认证 <a class="header-anchor" href="#api-认证" aria-label="Permalink to &quot;API 认证&quot;">​</a></h4><ol><li><strong>生成 API 密钥</strong>：为每个用户生成唯一的 API 密钥。当用户创建账户时，后端生成密钥并提供给用户。</li><li><strong>客户端请求</strong>：客户端在发起请求时需在 HTTP 头部附带 API 密钥。</li><li><strong>服务器端验证</strong>：服务器接收到请求后，提取并验证 API 密钥。如果密钥无效或缺失，请求将被拒绝。</li></ol><div class="language-javascript vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">javascript</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> org.springframework.stereotype.Component;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import javax.servlet.</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">*</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import javax.servlet.http.HttpServletRequest;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import javax.servlet.http.HttpServletResponse;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import java.io.IOException;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">@Component</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class ApiKeyAuthenticationFilter implements Filter {</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    @Override</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            throws IOException, ServletException {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        HttpServletRequest httpRequest = (HttpServletRequest) request;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        HttpServletResponse httpResponse = (HttpServletResponse) response;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        String apiKey = httpRequest.getHeader(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;X-API-KEY&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        if (!isValidApiKey(apiKey)) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            httpResponse.getWriter().write(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;Unauthorized&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            return;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        chain.doFilter(request, response);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private boolean isValidApiKey(String apiKey) {</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">        // 实现 API 密钥的验证逻辑</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        return true; </span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h4 id="api-限流" tabindex="-1">API 限流 <a class="header-anchor" href="#api-限流" aria-label="Permalink to &quot;API 限流&quot;">​</a></h4><ol><li><strong>滑动窗口算法</strong>：使用 Redis 来存储和计算每个用户的请求计数。</li><li><strong>请求计数</strong>：每个请求到达时，使用 Redis 记录该请求的时间戳。</li><li><strong>窗口计算</strong>：检查当前时间窗口内的请求数量，如果超过阈值，则拒绝请求。</li></ol><div class="language-javascript vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">javascript</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> org.springframework.data.redis.core.RedisTemplate;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import org.springframework.stereotype.Component;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import javax.servlet.</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">*</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import javax.servlet.http.HttpServletRequest;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import javax.servlet.http.HttpServletResponse;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import java.io.IOException;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import java.time.Instant;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import java.util.List;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import java.util.concurrent.TimeUnit;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">@Component</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class RateLimitingFilter implements Filter {</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    @Autowired</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    SlidingWindowRateLimiter limiter;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private final RedisTemplate&lt;String, String&gt; redisTemplate;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private static final int LIMIT = 100; </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 设置每分钟的请求限制</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private static final int WINDOW_SIZE_IN_SECONDS = 60; </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 时间窗口大小</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public RateLimitingFilter(RedisTemplate&lt;String, String&gt; redisTemplate) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        this.redisTemplate = redisTemplate;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    @Override</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            throws IOException, ServletException {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        HttpServletRequest httpRequest = (HttpServletRequest) request;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        HttpServletResponse httpResponse = (HttpServletResponse) response;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        String apiKey = httpRequest.getHeader(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;X-API-KEY&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        String key = </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;rate_limit:&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> + apiKey;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        long currentTime = Instant.now().getEpochSecond();</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        long windowStart = currentTime - WINDOW_SIZE_IN_SECONDS;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        boolean result = limiter.allowRequest(key);</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        if (result) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            httpResponse.setStatus(HttpServletResponse.SC_TOO_MANY_REQUESTS);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            httpResponse.getWriter().write(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;Too Many Requests&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            return;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        chain.doFilter(request, response);     </span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>这里面的SlidingWindowRateLimiter实现如下：</p><div class="language-javascript vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">javascript</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> redis.clients.jedis.Jedis;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class SlidingWindowRateLimiter {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private Jedis jedis;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private String key;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private int limit;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public SlidingWindowRateLimiter(Jedis jedis, String key, int limit) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        this.jedis = jedis;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        this.key = key;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        this.limit = limit;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public boolean allowRequest(String key) {</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">        // 当前时间戳</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        long currentTime = System.currentTimeMillis();</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">        // 使用Lua脚本来确保原子性操作</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        String luaScript = </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;local window_start = ARGV[1] - 60000\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;redis.call(&#39;ZREMRANGEBYSCORE&#39;, KEYS[1], &#39;-inf&#39;, window_start)\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;local current_requests = redis.call(&#39;ZCARD&#39;, KEYS[1])\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;if current_requests &lt; tonumber(ARGV[2]) then\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;    redis.call(&#39;ZADD&#39;, KEYS[1], ARGV[1], ARGV[1])\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;    return 1\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;else\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;    return 0\\n&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> +</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">                           &quot;end&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        Object result = jedis.eval(luaScript, 1, key, String.valueOf(currentTime), String.valueOf(limit));</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        </span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        return (Long) result == 1;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h3 id="其他安全和性能考虑" tabindex="-1">其他安全和性能考虑 <a class="header-anchor" href="#其他安全和性能考虑" aria-label="Permalink to &quot;其他安全和性能考虑&quot;">​</a></h3><ul><li><strong>API 密钥安全性</strong>：确保 API 密钥通过安全的方式传输（例如 HTTPS）。</li><li><strong>密钥旋转和管理</strong>：提供机制允许用户定期更换 API 密钥。</li><li><strong>错误处理和日志</strong>：合理记录错误和请求日志，以便于问题追踪和分析。</li></ul><p>通过这种结合了 API 密钥认证和滑动窗口限流的策略，可以有效提高 API 的安全性和稳定性，防止滥用和系统过载，同时保证合法用户的正常访问。</p><h3 id="学习资料" tabindex="-1">学习资料 <a class="header-anchor" href="#学习资料" aria-label="Permalink to &quot;学习资料&quot;">​</a></h3><p><a href="./article-3648d484c5f9dc.html">过滤器和拦截器的区别是什么？</a></p><p><a href="./article-4d229122895a7b.html">如何基于Redis实现滑动窗口限流？</a></p><p><a href="./article-8c86ea35e9530b.html">Cookie，Session，Token的区别是什么？</a></p>`,21)])])}const c=i(e,[["render",l]]);export{d as __pageData,c as default};
