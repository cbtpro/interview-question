import{_ as s,o as e,c as n,a7 as p}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"Spring中注入Bean有几种方式","description":"","frontmatter":{"title":"Spring中注入Bean有几种方式","tags":["Spring"]},"headers":[],"relativePath":"posts/article-e1a0468a8644e8.md","filePath":"posts/article-e1a0468a8644e8.md"}'),l={name:"posts/article-e1a0468a8644e8.md"};function i(t,a,o,c,r,d){return e(),n("div",null,[...a[0]||(a[0]=[p(`<h1 id="spring-中注入-bean-有几种方式" tabindex="-1">Spring 中注入 Bean 有几种方式 <a class="header-anchor" href="#spring-中注入-bean-有几种方式" aria-label="Permalink to &quot;Spring 中注入 Bean 有几种方式&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>注入 Bean，就是说已经有一个 Bean 了，我想在其他的 Bean 中使用它，就要注入。比如场景的我们在 Service 中注入Dao。</p><p>在 Spring 中，Bean 的注入也是非常常见的操作了，有以下几种形式。</p><h3 id="使用-autowired-注解" tabindex="-1">使用<code>@Autowired</code> 注解 <a class="header-anchor" href="#使用-autowired-注解" aria-label="Permalink to &quot;使用\`@Autowired\` 注解&quot;">​</a></h3><p>@Autowired 注解是Spring框架的一部分，用于自动装配（自动注入）Spring Bean到其他Bean中。</p><p>他可以标注在字段（成员变量）、构造器、以及 setter 方法上。</p><h4 id="字段注入" tabindex="-1">字段注入 <a class="header-anchor" href="#字段注入" aria-label="Permalink to &quot;字段注入&quot;">​</a></h4><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    private exampleRepository exampleRepository;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p><a href="./article-862936545da2f1.html">为什么Spring不建议使用基于字段的依赖注入？</a></p><h4 id="构造器注入" tabindex="-1">构造器注入 <a class="header-anchor" href="#构造器注入" aria-label="Permalink to &quot;构造器注入&quot;">​</a></h4><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private exampleRepository exampleRepository;</span></span>
<span class="line"><span>    </span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    public exampleService(exampleRepository exampleRepository){</span></span>
<span class="line"><span>        this.exampleRepository = exampleRepository;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h4 id="setter-注入" tabindex="-1">setter 注入 <a class="header-anchor" href="#setter-注入" aria-label="Permalink to &quot;setter 注入&quot;">​</a></h4><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private exampleRepository exampleRepository;</span></span>
<span class="line"><span>    </span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    public void setexampleRepository(exampleRepository exampleRepository){</span></span>
<span class="line"><span>        this.exampleRepository = exampleRepository;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="使用-resource-和-inject-注解" tabindex="-1">使用 <code>@Resource</code> 和 <code>@Inject</code> 注解 <a class="header-anchor" href="#使用-resource-和-inject-注解" aria-label="Permalink to &quot;使用 \`@Resource\` 和 \`@Inject\` 注解&quot;">​</a></h3><p>Bean的注入，除了用 Spring 中提供的注解以外，还可以用 JDK 给我们提供的注解，包括了<code>@Resource</code> 和 <code>@Inject</code> 。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span>    @Resource</span></span>
<span class="line"><span>    private exampleRepository exampleRepository;</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Component</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span>    @Inject</span></span>
<span class="line"><span>    private exampleRepository exampleRepository;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p><a href="./article-e93f7c87c1bb1d.html">Autowired和Resource的关系？</a></p><h3 id="使用xml-配置文件" tabindex="-1">使用XML 配置文件 <a class="header-anchor" href="#使用xml-配置文件" aria-label="Permalink to &quot;使用XML 配置文件&quot;">​</a></h3><p>除了用注解以外，还可以用传统的XML 文件的配置方式，也能实现 Bean 的注入。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;beans&gt;</span></span>
<span class="line"><span>    &lt;bean id=&quot;exampleRepository&quot; class=&quot;com.java.bagu.demo.exampleRepository&quot;/&gt;</span></span>
<span class="line"><span>    &lt;bean id=&quot;exampleService&quot; class=&quot;com.java.bagu.demo.exampleService&quot;&gt;</span></span>
<span class="line"><span>        &lt;property name=&quot;exampleRepository&quot; ref=&quot;exampleRepository&quot;/&gt;</span></span>
<span class="line"><span>    &lt;/bean&gt;</span></span>
<span class="line"><span>&lt;/beans&gt;</span></span></code></pre></div><h3 id="构造器自动注入" tabindex="-1">构造器自动注入 <a class="header-anchor" href="#构造器自动注入" aria-label="Permalink to &quot;构造器自动注入&quot;">​</a></h3><p>除了以上几种情况意外，还有一个可能很少有人注意到，其实从 Spring 4.3 开始，除非一个类中声明了至少两个构造函数，否则不需要用 <code>@Autowired</code> 标注构造函数，这个构造函数也能直接注入 Bean：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private exampleRepository exampleRepository;</span></span>
<span class="line"><span>    </span></span>
<span class="line"><span>    public exampleService(exampleRepository exampleRepository){</span></span>
<span class="line"><span>        this.exampleRepository = exampleRepository;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="factorybean" tabindex="-1">FactoryBean <a class="header-anchor" href="#factorybean" aria-label="Permalink to &quot;FactoryBean&quot;">​</a></h3><p>说 FactoryBean 你可能不理解，看以下代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @DubboReference(version = &quot;1.0.0&quot;)</span></span>
<span class="line"><span>    private exampleRemoteFacadeService exampleRemoteFacadeService;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里用到了@DubboReference把示例RemoteFacadeService这个 bean给注入进来了。@DubboReference其实是RPC 框架Dubbo 提供的一个注解，他的实现原理其实就是基于 FactoryBean来创建并配置Dubbo服务的代理对象的。</p><p>具体的实现原理及过程可以参考：</p><p><a href="./article-26b8928fd9e548.html">BeanFactory和FactroyBean的关系？</a></p>`,30)])])}const m=s(l,[["render",i]]);export{u as __pageData,m as default};
