import{_ as n,o as a,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const t="/media/Tomcat/61881efc5af7e4.png",u=JSON.parse('{"title":"过滤器和拦截器的区别是什么？","description":"","frontmatter":{"title":"过滤器和拦截器的区别是什么？","tags":["Tomcat"]},"headers":[],"relativePath":"posts/article-3648d484c5f9dc.md","filePath":"posts/article-3648d484c5f9dc.md"}'),l={name:"posts/article-3648d484c5f9dc.md"};function i(r,s,c,o,d,g){return a(),e("div",null,[...s[0]||(s[0]=[p('<h1 id="过滤器和拦截器的区别是什么" tabindex="-1">过滤器和拦截器的区别是什么？ <a class="header-anchor" href="#过滤器和拦截器的区别是什么" aria-label="Permalink to &quot;过滤器和拦截器的区别是什么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>一般这个问题，主要是因为在SpringMVC的应用中，过滤器和拦截器都是用来对请求进行预处理、过滤、拦截的，所以经常会放在一起比较。不过他们其实还有一些区别的。</p><p>他们的主要区别在于作用和生效的位置不同，过滤器是在请求进入Servlet容器之前拦截请求并对请求进行处理，而拦截器是在请求进入Servlet容器之后，但在进入Controller之前拦截请求并对请求进行处理，也可以在响应返回客户端之前，拦截响应并对响应进行处理。</p><p><strong>在Tomcat中，一次请求会先进入到Tomcat容器，然后经过Filter的处理，处理通过之后才会进入到Servlet容器，进入到Servlet容器之后，才会在Servlet执行的前后执行Intercepter。</strong></p><p><img src="'+t+`" alt="1681637359987-23b72280-ad3d-448a-b701-18f83101941f.png"></p><p>过滤器在请求进入Servlet容器之前拦截请求并对请求进行处理，比如对请求进行安全验证、日志记录等，之后将请求转发给对应的Servlet进行处理。<strong>过滤器是基于Java Servlet规范实现的，可以通过配置web.xml文件进行实现。</strong></p><p>拦截器是在请求进入Servlet容器之后，拦截请求并对请求进行处理，也可以在响应返回客户端之前，拦截响应并对响应进行处理。拦截器可以对请求进行更加精细的控制，例如进行AOP、权限控制、事务管理等操作。<strong>拦截器是基于Spring框架实现的，可以通过定义拦截器类实现。</strong></p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="代码实现" tabindex="-1">代码实现 <a class="header-anchor" href="#代码实现" aria-label="Permalink to &quot;代码实现&quot;">​</a></h2><p>定义一个过滤器，需要实现javax.servlet.Filter接口：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class LoginFilter implements Filter {</span></span>
<span class="line"><span>    public void init(FilterConfig config) throws ServletException {</span></span>
<span class="line"><span>        // 初始化</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain) throws ServletException, IOException {</span></span>
<span class="line"><span>        // 登录验证和处理</span></span>
<span class="line"><span>        chain.doFilter(req, resp);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    public void destroy() {</span></span>
<span class="line"><span>        // 销毁</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>并且需要在web.xml文件中把他配置上:</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;filter&gt;</span></span>
<span class="line"><span>    &lt;filter-name&gt;LoginFilter&lt;/filter-name&gt;</span></span>
<span class="line"><span>    &lt;filter-class&gt;com.example.LoginFilter&lt;/filter-class&gt;</span></span>
<span class="line"><span>&lt;/filter&gt;</span></span>
<span class="line"><span>&lt;filter-mapping&gt;</span></span>
<span class="line"><span>    &lt;filter-name&gt;LoginFilter&lt;/filter-name&gt;</span></span>
<span class="line"><span>    &lt;url-pattern&gt;/*&lt;/url-pattern&gt;</span></span>
<span class="line"><span>&lt;/filter-mapping&gt;</span></span></code></pre></div><p>或者通过注解也可以。</p><p>在 LoginFilter上添加@WebFilter注解，并在启动类上增加@ServletComponentScan(&quot;com.示例.filter.LoginFilter&quot;)注解。也可替代xml文件中的配置。</p><p>想要定义一个拦截器，需要实现org.springframework.web.servlet.HandlerInterceptor接口：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class LoginInterceptor implements HandlerInterceptor {</span></span>
<span class="line"><span>    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {</span></span>
<span class="line"><span>       // 登录验证和处理</span></span>
<span class="line"><span>        return true;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    public void postHandle(HttpServletRequest request, HttpServletResponse response, Object handler, ModelAndView modelAndView) throws Exception {</span></span>
<span class="line"><span>        // 后处理</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {</span></span>
<span class="line"><span>        // 完成处理</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>并且在SpringMVC中进行配置：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;mvc:interceptors&gt;</span></span>
<span class="line"><span>    &lt;mvc:interceptor&gt;</span></span>
<span class="line"><span>        &lt;mvc:mapping path=&quot;/api/*&quot;/&gt;</span></span>
<span class="line"><span>        &lt;bean class=&quot;com.example.LoginInterceptor&quot;/&gt;</span></span>
<span class="line"><span>    &lt;/mvc:interceptor&gt;</span></span>
<span class="line"><span>&lt;/mvc:interceptors&gt;</span></span></code></pre></div><p>或者</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class WebConfig implements WebMvcConfigurer {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void addInterceptors(InterceptorRegistry registry) {</span></span>
<span class="line"><span>        registry.addInterceptor(new LoginInterceptor()).addPathPatterns(&quot;/api/*&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,22)])])}const v=n(l,[["render",i]]);export{u as __pageData,v as default};
