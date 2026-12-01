import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"LoadBalancer和Ribbon的区别是什么？为什么用他替代Ribbon？","description":"","frontmatter":{"title":"LoadBalancer和Ribbon的区别是什么？为什么用他替代Ribbon？","tags":["SpringCloud"]},"headers":[],"relativePath":"posts/article-719033ffd7dd48.md","filePath":"posts/article-719033ffd7dd48.md"}'),l={name:"posts/article-719033ffd7dd48.md"};function i(t,a,o,c,r,d){return s(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="loadbalancer和ribbon的区别是什么-为什么用他替代ribbon" tabindex="-1">LoadBalancer和Ribbon的区别是什么？为什么用他替代Ribbon？ <a class="header-anchor" href="#loadbalancer和ribbon的区别是什么-为什么用他替代ribbon" aria-label="Permalink to &quot;LoadBalancer和Ribbon的区别是什么？为什么用他替代Ribbon？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>Ribbon是Netflix推出的负载均衡组件，<strong>但是从2020年开始，Netflix推出的很多SpringCloud组件都宣布不再更新维护了</strong>，所以，SpringCloud就自己推出了Spring Cloud LoadBalancer 来代替Ribbon，所以，在Spring Cloud 2020.0版本中，Ribbon已经被标记为过时，官方推荐使用Spring Cloud LoadBalancer。</p><p>LoadBalancer是Spring Cloud官方提供的负载均衡组件，可用于替代Ribbon。其使用方式与Ribbon基本兼容，可以从Ribbon进行平滑过渡。</p><p>其实LoadBalancer就是Ribbon的替代品，二者在功能和使用上没什么太大的差别，如果一定要说一说他们之间的差别的话，主要有这几个：</p><ol><li>实现方式：Ribbon是一个独立的第三方的库，需要单独引入。而Spring Cloud LoadBalancer是Spring Cloud的一个组件，集成在Spring Cloud中，可以直接使用。</li><li>易用性：Ribbon是一个较为底层的负载均衡器，需要开发人员手动配置负载均衡策略和服务发现机制。而Spring Cloud LoadBalancer提供了一个更高层次的抽象，将负载均衡策略和服务发现机制的实现进行了封装，使开发人员更容易使用。</li><li>生态完整：Spring Cloud LoadBalancer与Spring Cloud的其他组件紧密集成，具有更好的易用性和稳定性，而且与Ribbon相比，更加轻量级，性能更好。</li></ol><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="使用示例" tabindex="-1">使用示例 <a class="header-anchor" href="#使用示例" aria-label="Permalink to &quot;使用示例&quot;">​</a></h2><p>在项目的pom.xml文件中添加以下依赖：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;dependency&gt;</span></span>
<span class="line"><span>    &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;</span></span>
<span class="line"><span>    &lt;artifactId&gt;spring-cloud-starter-loadbalancer&lt;/artifactId&gt;</span></span>
<span class="line"><span>&lt;/dependency&gt;</span></span></code></pre></div><p>创建一个RestTemplate对象，并使用@LoadBalanced注解进行标记：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class AppConfig {</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    @LoadBalanced</span></span>
<span class="line"><span>    public RestTemplate restTemplate() {</span></span>
<span class="line"><span>        return new RestTemplate();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>实现服务调用：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Service</span></span>
<span class="line"><span>public class MyService {</span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    private RestTemplate restTemplate;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String callService() {</span></span>
<span class="line"><span>        String url = &quot;http://my-service/my-api&quot;;</span></span>
<span class="line"><span>        return restTemplate.getForObject(url, String.class);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在上面的示例中，在实际调用时，会从提供&quot;my-service&quot;的服务提供者中，自动选择一个可用的实例进行服务调用。</p><p>Spring Cloud LoadBalancer默认提供了一些常见的负载均衡算法，例如轮询、随机等。如果需要选择其他复杂的负载均衡算法，可以通过在应用程序配置文件中指定配置属性来进行设置：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>spring.cloud.loadbalancer.configurations.my-service=random</span></span></code></pre></div><p>或者使用注解@LoadBalancerClient</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>@LoadBalancerClient(name = &quot;my-service&quot;, configuration = RandomLoadBalancerConfig.class)</span></span>
<span class="line"><span>public class AppConfig {</span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    @LoadBalanced</span></span>
<span class="line"><span>    public RestTemplate restTemplate() {</span></span>
<span class="line"><span>        return new RestTemplate();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,19)])])}const g=n(l,[["render",i]]);export{u as __pageData,g as default};
