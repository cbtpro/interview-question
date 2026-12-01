import{_ as a,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const l="/media/SpringCloud/d55da311a7ed23.png",b=JSON.parse('{"title":"什么是Zuul网关，有什么用？","description":"","frontmatter":{"title":"什么是Zuul网关，有什么用？","tags":["SpringCloud"]},"headers":[],"relativePath":"posts/article-fd6c8bd07b96ef.md","filePath":"posts/article-fd6c8bd07b96ef.md"}'),i={name:"posts/article-fd6c8bd07b96ef.md"};function t(r,s,c,o,u,d){return n(),p("div",null,[...s[0]||(s[0]=[e('<h1 id="什么是zuul网关-有什么用" tabindex="-1">什么是Zuul网关，有什么用？ <a class="header-anchor" href="#什么是zuul网关-有什么用" aria-label="Permalink to &quot;什么是Zuul网关，有什么用？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>Zuul是一个开源的网关服务，主要用于将客户端请求路由到相应的微服务实例。它是Netflix公司开发的，现在成为了Spring Cloud生态系统中的一部分。</p><p>网关就相当于是一个前置的入口，所有的请求都要经过他，然后通过它进行服务转发和路由。</p><p><img src="'+l+`" alt="1681548771739-ceb1ed3e-47f0-49bb-9dc0-3903123033db.png"></p><p>网关能带来几个好处，首先比较容易想到的就是他承担了统一的入口和出口的角色，所有的请求都需要经过他，那么他就可以很方便的管理这些服务。</p><p>其次，因为所有请求都要经过他， 所以他可以做<strong>负载均衡</strong>以及<strong>动态路由</strong>。根据不同的负载均衡算法，或者根据请求的参数内容，进行决策选择一个合适的后端服务进行调用。</p><p>其他他还有把很多公共的服务集成进来，比如做统一的鉴权、统一的异常处理等，还可以做各种粒度的限流、降级和熔断的操作。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="示例" tabindex="-1">示例 <a class="header-anchor" href="#示例" aria-label="Permalink to &quot;示例&quot;">​</a></h2><p>以一个简单的示例为例，假设我们有两个服务，一个是 User Service，一个是 Order Service，它们的访问地址分别是：</p><ul><li><code>http://localhost:8081/user</code></li><li><code>http://localhost:8082/order</code></li></ul><p>我们可以在注册中心注册一个 Zuul 服务，然后在 Zuul 服务中配置路由规则，将不同的请求路由给不同的服务：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span># application.yml</span></span>
<span class="line"><span></span></span>
<span class="line"><span>spring:</span></span>
<span class="line"><span>  application:</span></span>
<span class="line"><span>    name: api-gateway</span></span>
<span class="line"><span></span></span>
<span class="line"><span>zuul:</span></span>
<span class="line"><span>  routes:</span></span>
<span class="line"><span>    user-service:</span></span>
<span class="line"><span>      path: /user/**</span></span>
<span class="line"><span>      url: http://localhost:8081/user</span></span>
<span class="line"><span>    order-service:</span></span>
<span class="line"><span>      path: /order/**</span></span>
<span class="line"><span>      url: http://localhost:8082/order</span></span></code></pre></div><p>这样，我们就可以通过访问 <code>http://localhost:8080/user/xxx</code> 来访问 User Service，通过访问 <code>http://localhost:8080/order/xxx</code> 来访问 Order Service 。</p><p>至于前面说的一些鉴权， 限流等，可以通过ZuulFilter来实现，这个是Zuul中的一个组件，用于实现请求拦截和过滤。</p><p>比如使用RateLimiter实现一个简单的限流：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class RateLimitFilter extends ZuulFilter {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private static final RateLimiter RATE_LIMITER = RateLimiter.create(10);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public String filterType() {</span></span>
<span class="line"><span>        return &quot;pre&quot;;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public int filterOrder() {</span></span>
<span class="line"><span>        return 0;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public boolean shouldFilter() {</span></span>
<span class="line"><span>        return true;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public Object run() throws ZuulException {</span></span>
<span class="line"><span>        if (!RATE_LIMITER.tryAcquire()) {</span></span>
<span class="line"><span>            throw new ZuulException(&quot;Too many requests&quot;, HttpStatus.TOO_MANY_REQUESTS.value(), &quot;Rate limit exceeded&quot;);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        return null;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,18)])])}const m=a(i,[["render",t]]);export{b as __pageData,m as default};
