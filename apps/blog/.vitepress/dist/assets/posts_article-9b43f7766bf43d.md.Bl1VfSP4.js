import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const m=JSON.parse('{"title":"Spring中创建Bean有几种方式_","description":"","frontmatter":{"title":"Spring中创建Bean有几种方式_","tags":["Spring"]},"headers":[],"relativePath":"posts/article-9b43f7766bf43d.md","filePath":"posts/article-9b43f7766bf43d.md"}'),l={name:"posts/article-9b43f7766bf43d.md"};function i(t,a,o,c,r,u){return s(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="spring中创建bean有几种方式" tabindex="-1">Spring中创建Bean有几种方式? <a class="header-anchor" href="#spring中创建bean有几种方式" aria-label="Permalink to &quot;Spring中创建Bean有几种方式?&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>Spring 的 Bean 的创建有以下几种方式，从常见到不常见开始逐一列举：</p><h3 id="通过-component系列注解" tabindex="-1">通过@Component系列注解 <a class="header-anchor" href="#通过-component系列注解" aria-label="Permalink to &quot;通过@Component系列注解&quot;">​</a></h3><p>Spring 中提供了很多注解，可以直接把一个类的实例定义成 Bean。常见的有：</p><ul><li>@Component</li><li>@Service</li><li>@Repository</li><li>@Controller</li></ul><p><a href="./article-04204ce137f029.html">Spring中@Service 、@Component、@Repository等注解区别是什么？</a></p><p>代码实现如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Service</span></span>
<span class="line"><span>public class exampleService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String helloWorld(String name) {</span></span>
<span class="line"><span>        return &quot;Hello, &quot; + name + &quot;!&quot;;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Component</span></span>
<span class="line"><span>public class exampleInvokeHandler {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String helloWorld(String name) {</span></span>
<span class="line"><span>        return &quot;Hello, &quot; + name + &quot;!&quot;;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Controller</span></span>
<span class="line"><span>public class exampleController {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String helloWorld(String name) {</span></span>
<span class="line"><span>        return &quot;Hello, &quot; + name + &quot;!&quot;;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Repository</span></span>
<span class="line"><span>public class exampleRepository {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String helloWorld(String name) {</span></span>
<span class="line"><span>        return &quot;Hello, &quot; + name + &quot;!&quot;;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="通过-bean-注解" tabindex="-1">通过@Bean 注解 <a class="header-anchor" href="#通过-bean-注解" aria-label="Permalink to &quot;通过@Bean 注解&quot;">​</a></h3><p>在 SpringBoot 的应用中，我们通常会见到通过<code>@Bean</code> 注解来定义 Bean 的代码，尤其是在我们自己需要封装 Starter 的时候。</p><p><a href="./article-b3b07a49fe272b.html">如何自定义一个starter？</a></p><p>通过在类上使用 <code>@Configuration</code> 注解，然后类内部的方法上增加 <code>@Bean</code> 注解，来用该方法来定义一个 Bean。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span></span></span>
<span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class exampleConfiguration {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public exampleService exampleService() {</span></span>
<span class="line"><span>        return new exampleServiceImpl();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="通过-xml-配置" tabindex="-1">通过 xml 配置 <a class="header-anchor" href="#通过-xml-配置" aria-label="Permalink to &quot;通过 xml 配置&quot;">​</a></h3><p>在SpringBoot 流行以前，这种方式挺多的， SpringBoot 流行起来之后，这么用的越来越少了。通过 xml 的方式来定义 Bean。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;beans xmlns=&quot;http://www.springframework.org/schema/beans&quot;</span></span>
<span class="line"><span>       xmlns:xsi=&quot;http://www.w3.org/2001/XMLSchema-instance&quot;</span></span>
<span class="line"><span>       xsi:schemaLocation=&quot;http://www.springframework.org/schema/beans http://www.springframework.org/schema/beans/spring-beans.xsd&quot;&gt;</span></span>
<span class="line"><span>    &lt;bean id=&quot;exampleService&quot; class=&quot;com.java.bagu.demo.exampleServiceImpl&quot;/&gt;</span></span>
<span class="line"><span>&lt;/beans&gt;</span></span></code></pre></div><p>这种方式会调用示例ServiceImpl的无参构造函数创建 Bean，同时还没用工厂 ：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;beans xmlns=&quot;http://www.springframework.org/schema/beans&quot;</span></span>
<span class="line"><span>       xmlns:xsi=&quot;http://www.w3.org/2001/XMLSchema-instance&quot;</span></span>
<span class="line"><span>       xsi:schemaLocation=&quot;http://www.springframework.org/schema/beans http://www.springframework.org/schema/beans/spring-beans.xsd&quot;&gt;</span></span>
<span class="line"><span>    &lt;bean id=&quot;exampleService&quot; class=&quot;com.java.bagu.demo.exampleServiceImpl&quot; factory-method=&quot;init&quot;/&gt;</span></span>
<span class="line"><span>&lt;/beans&gt;</span></span></code></pre></div><h3 id="使用-import-注解" tabindex="-1">使用 @Import 注解 <a class="header-anchor" href="#使用-import-注解" aria-label="Permalink to &quot;使用 @Import 注解&quot;">​</a></h3><p>@Import注解的作用是快速导入某一个或多个类，使这些类能够被Spring加载到IOC容器中进行管理。让类被 Spring 的 IOC 容器管理，这不就是创建 Bean 么，所以，这种方式也可以。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Import({exampleServiceImpl.class})</span></span>
<span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class exampleConfiguration {</span></span>
<span class="line"><span>}</span></span></code></pre></div><h3 id="其他注解" tabindex="-1">其他注解 <a class="header-anchor" href="#其他注解" aria-label="Permalink to &quot;其他注解&quot;">​</a></h3><p>先说一个大家可能都用过（或者见过，或者听说过）的一种 bean 注入的方式：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@DubboService(version = &quot;1.0.0&quot;)</span></span>
<span class="line"><span>public class exampleRemoteServiceImpl implements exampleRemoteFacadeService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这就是直接没有用前面提到的任何一种方式，而是直接用了@DubboService注解，这个其实是 RPC框架 Dubbo 提供的一个注解，他也能把一个类的实例创建出来，并且放到 Spring 的容器中作为一个 Bean，等待后续被远程调用。</p><p>在 Spring 应用启动过程中，Dubbo 通过自定义的 <code>BeanDefinitionRegistryPostProcessor</code> 和 <code>BeanFactoryPostProcessor</code> 来扫描配置的包路径，识别出带有 <code>@DubboService</code> 注解的类。这些处理器解析注解中的属性（如接口类、版本号、超时时间等），并基于这些信息创建 Spring 的 <code>BeanDefinition</code>。</p>`,27)])])}const h=n(l,[["render",i]]);export{m as __pageData,h as default};
