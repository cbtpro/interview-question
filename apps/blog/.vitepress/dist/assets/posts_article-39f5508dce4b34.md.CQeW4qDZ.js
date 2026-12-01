import{_ as n,o as s,c as p,a7 as l}from"./chunks/framework.CawFhvtN.js";const e="/media/SpringCloud/bca89ad78707ed.png",i="/media/SpringCloud/cae33d66c2be1c.png",t="/media/SpringCloud/23eba343cd2980.png",R=JSON.parse('{"title":"Ribbon是怎么做负载均衡的？","description":"","frontmatter":{"title":"Ribbon是怎么做负载均衡的？","tags":["SpringCloud"]},"headers":[],"relativePath":"posts/article-39f5508dce4b34.md","filePath":"posts/article-39f5508dce4b34.md"}'),o={name:"posts/article-39f5508dce4b34.md"};function c(r,a,d,b,u,g){return s(),p("div",null,[...a[0]||(a[0]=[l('<h1 id="ribbon是怎么做负载均衡的" tabindex="-1">Ribbon是怎么做负载均衡的？ <a class="header-anchor" href="#ribbon是怎么做负载均衡的" aria-label="Permalink to &quot;Ribbon是怎么做负载均衡的？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>**Ribbon是一种客户端负载均衡的解决方案，**它通常与Spring Cloud一起使用，以在微服务架构中实现负载均衡。</p><p>客户端负载均衡器的实现原理是通过注册中心，如 Nacos，将可用的服务列表拉取到本地（客户端），再通过客户端负载均衡器（设置的负载均衡策略）获取到某个服务器的具体 ip 和端口，然后再通过 Http 框架请求服务并得到结果。</p><p><img src="'+e+'" alt="1683878166235-0fca0c8a-624e-4ec0-a906-6eed33ef387c.png"></p><p>Ribbon通过在客户端中添加拦截器来实现负载均衡。当客户端发出请求时，拦截器会根据一组预定义的规则选择一个服务实例来处理请求。这些规则可以基于多个因素进行选择，包括服务实例的可用性、响应时间、负载等级等。</p><p>Ribbon的核心是<strong>负载均衡算法</strong>，它决定了如何选择服务实例。Ribbon提供了多种负载均衡算法，包括轮询、随机、加权随机、加权轮询、最少连接数等，他们的具体实现是实现了IRule接口，继承自AbstractLoadBalanceRule实现的：</p><p><img src="'+i+`" alt="1683884330518-d0f60d7c-4974-4cb5-9484-bc0e7b09ee08.png"></p><ul><li>轮询策略：RoundRobinRule <ul><li>按照一定的顺序依次调用服务实例。比如一共有 3 个服务，依次调用服务 1、服务 2、服务3</li></ul></li><li>权重策略：WeightedResponseTimeRule <ul><li>每个服务提供者的响应时间分配一个权重，响应时间越长，权重越小。 它的实现原理是，刚开始使用轮询策略并开启一个计时器，每一段时间收集一次所有服务提供者的平均响应时间，然后再给每个服务提供者附上一个权重，权重越高被选中的概率也越大。</li></ul></li><li>随机策略：RandomRule <ul><li>这种实现很简单，从服务提供者的列表中随机选择一个服务实例。</li></ul></li><li>最小连接数策略：BestAvailableRule <ul><li>遍历服务提供者列表，选取连接数最小的⼀个服务实例。如果有相同的最小连接数，那么会调用轮询策略进行选取。</li></ul></li><li>重试策略：RetryRule <ul><li>按照轮询策略来获取服务，如果获取的服务实例为 null 或已经失效，则在指定的时间之内不断地进行重试来获取服务，如果超过指定时间依然没获取到服务实例则返回 null。</li></ul></li><li>可用敏感性策略：AvailabilityFilteringRule <ul><li>先过滤掉非健康的服务实例，然后再选择连接数较小的服务实例。</li></ul></li><li>区域敏感策略：ZoneAvoidanceRule <ul><li>根据服务所在区域（zone）的性能和服务的可用性来选择服务实例，在没有区域的环境下，该策略和轮询策略类似。</li></ul></li></ul><p>Ribbon还提供了一些高级功能，如服务列表的动态刷新、失败重试、请求重试、请求超时控制等。这些功能可以帮助客户端更好地适应动态的服务拓扑，并提高系统的可用性和容错性。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="ribbon结合nacos使用" tabindex="-1">Ribbon结合Nacos使用 <a class="header-anchor" href="#ribbon结合nacos使用" aria-label="Permalink to &quot;Ribbon结合Nacos使用&quot;">​</a></h2><p><u>但是需要注意的是，Nacos 2021 移除了Ribbon的支持，取而代之的是spring-cloud-loadbalancer</u></p><p>1、POM依赖增加对Nacos和Ribbon的依赖：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;dependency&gt;</span></span>
<span class="line"><span>    &lt;groupId&gt;com.alibaba.cloud&lt;/groupId&gt;</span></span>
<span class="line"><span>    &lt;artifactId&gt;spring-cloud-starter-alibaba-nacos-discovery&lt;/artifactId&gt;</span></span>
<span class="line"><span>    &lt;version&gt;2.2.5.RELEASE&lt;/version&gt;</span></span>
<span class="line"><span>&lt;/dependency&gt;</span></span>
<span class="line"><span>&lt;dependency&gt;</span></span>
<span class="line"><span>    &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;</span></span>
<span class="line"><span>    &lt;artifactId&gt;spring-cloud-starter-netflix-ribbon&lt;/artifactId&gt;</span></span>
<span class="line"><span>    &lt;version&gt;2.2.10.RELEASE&lt;/version&gt;</span></span>
<span class="line"><span>&lt;/dependency&gt;</span></span></code></pre></div><p>在Spring Boot应用程序中配置Nacos注册中心：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>spring:</span></span>
<span class="line"><span>  cloud:</span></span>
<span class="line"><span>    nacos:</span></span>
<span class="line"><span>      discovery:</span></span>
<span class="line"><span>        server-addr: \${NACOS_SERVER_ADDR:localhost:8848}</span></span></code></pre></div><p>在需要调用远程服务的类中注入Ribbon Client：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@RestController</span></span>
<span class="line"><span>public class MyController {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    private RestTemplate restTemplate;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @GetMapping(&quot;/invoke&quot;)</span></span>
<span class="line"><span>    public String invoke() {</span></span>
<span class="line"><span>        // 发送请求并获取响应</span></span>
<span class="line"><span>        String response = restTemplate.getForObject(&quot;http://my-service/my-api&quot;, String.class);</span></span>
<span class="line"><span>        return response;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在应用程序启动类中配置Ribbon Client：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class RibbonConfig {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public IRule ribbonRule() {</span></span>
<span class="line"><span>        // 使用随机算法选择服务实例</span></span>
<span class="line"><span>        return new RandomRule();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    @LoadBalanced	//使用@LoadBalanced注解来启用负载均衡功能。</span></span>
<span class="line"><span>    public RestTemplate restTemplate(RestTemplateBuilder builder) {</span></span>
<span class="line"><span>        return builder.build();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h2 id="ribbon工作流程" tabindex="-1">Ribbon工作流程 <a class="header-anchor" href="#ribbon工作流程" aria-label="Permalink to &quot;Ribbon工作流程&quot;">​</a></h2><p>Ribbon的工作流程大致如下：</p><ol><li>服务提供者先将自己注册到Nacos、Eureka等注册中心中。</li><li>客户端向Ribbon发送请求。Ribbon将请求的目标服务名称和API路径解析出来。</li><li>Ribbon根据服务名称去注册中心（如Eureka、Consul、Nacos等）获取可用的服务实例列表。</li><li>Ribbon通过负载均衡算法（如轮询、随机、加权随机、最少活跃数等）从实例列表中选择一台目标服务器，将请求转发给目标服务器。</li><li>目标服务器处理请求并返回响应给客户端。</li><li>客户端接收到响应后进行处理。</li></ol><hr><p><img src="`+t+'" alt="1683885945887-5a170460-5d9a-4a82-83ea-87fa0ad1c632.png"></p>',26)])])}const m=n(o,[["render",c]]);export{R as __pageData,m as default};
