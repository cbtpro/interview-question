import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const y=JSON.parse('{"title":"你在工作中是如何使用设计模式的？","description":"","frontmatter":{"title":"你在工作中是如何使用设计模式的？","tags":["设计模式"]},"headers":[],"relativePath":"posts/article-5da3bba9e9b869.md","filePath":"posts/article-5da3bba9e9b869.md"}'),l={name:"posts/article-5da3bba9e9b869.md"};function i(c,a,t,r,o,d){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="你在工作中是如何使用设计模式的" tabindex="-1">你在工作中是如何使用设计模式的？ <a class="header-anchor" href="#你在工作中是如何使用设计模式的" aria-label="Permalink to &quot;你在工作中是如何使用设计模式的？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>工作中常用的设计模式有很多，如单例、工厂、策略、模板等。<strong>一般在工作中，是可以把策略、工厂和模板一起结合着来使用的。</strong></p><p>当我们需要有多个具体的策略服务的时候，那不同的内容放到策略服务中，那些公共的东西就可以抽象出来放到模板方法中了。那这些策略服务该如何管理呢？什么时候用什么策略服务呢？这时候就可以借助工厂来管理这些服务。</p><p>如以下例子， 我们需要定义一个支付服务，里面有一个支付方法：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public interface PayService {</span></span>
<span class="line"><span>    public void pay(PayRequest payRequest);</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class PayRequest {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这是一个单独的接口，只定义了一个方法，那么，我们再把所有支付渠道中公共的代码抽出来，定义一个抽象类：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public abstract class AbstractPayService implements PayService {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void pay(PayRequest payRequest) {</span></span>
<span class="line"><span>      	//前置检查</span></span>
<span class="line"><span>        validateRequest(payRequest);</span></span>
<span class="line"><span>      	//支付核心逻辑</span></span>
<span class="line"><span>        doPay(payRequest);</span></span>
<span class="line"><span>      	//后置处理</span></span>
<span class="line"><span>        postPay(payRequest);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public abstract void doPay(PayRequest payRequest);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private void postPay(PayRequest payRequest) {</span></span>
<span class="line"><span>        //支付成功的后置处理</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void validateRequest(PayRequest payRequest) {</span></span>
<span class="line"><span>        //参数检查</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这个抽象类中首先把pay方法给实现了，然后编排了几个其他的方法，这些公共的方法在抽象类中直接实现了，具体的支付核心实现，留给实现类去实现就行了。</p><p>然后我们就可以定义多个策略服务了：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Service</span></span>
<span class="line"><span>public class AlipayPayService extends AbstractPayService {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void doPay(PayRequest payRequest) {</span></span>
<span class="line"><span>        //支付宝支付逻辑</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>@Service</span></span>
<span class="line"><span>public class WechatPayService extends AbstractPayService {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void doPay(PayRequest payRequest) {</span></span>
<span class="line"><span>        //微信支付逻辑</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这些服务定义好了之后，需要有一个地方统一管理，那就定义一个工厂吧：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.util.Map;</span></span>
<span class="line"><span>import java.util.concurrent.ConcurrentHashMap;</span></span>
<span class="line"><span>@Service</span></span>
<span class="line"><span>public class PayServiceFactory {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    public Map&lt;String, PayService&gt; payServiceMap = new ConcurrentHashMap&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public PayService getPayService(String payChannel) {</span></span>
<span class="line"><span>        // alipay -&gt; alipayPayService</span></span>
<span class="line"><span>        // wechat -&gt; wechatPayService</span></span>
<span class="line"><span>        return payServiceMap.get(payChannel + &quot;PayService&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在工厂中，把PayService的所有实现全部都注入到payServiceMap中，然后再需要用的是，直接调他的getPayService方法就行了。</p><p><a href="./article-6fbced5714a640.html">Spring的@Autowired能用在Map上吗？</a></p><p>这样，在使用的时候，只需要通过工厂就能获取对应的策略服务进行服务调用了：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class PayDomainService {</span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    PayServiceFactory payServiceFactory;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void pay(PayRequest payRequest) {</span></span>
<span class="line"><span>        String payChannel = payRequest.getPayChannel();</span></span>
<span class="line"><span>        payServiceFactory.getPayService(payChannel).pay(payRequest);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上，我们借助了Spring，结合了策略、模板以及工厂，实现了我们想要的功能，通过多种设计模式，减少重复代码，提升可维护性，也让代码更容易阅读和理解。</p>`,18)])])}const v=s(l,[["render",i]]);export{y as __pageData,v as default};
