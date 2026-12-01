import{_ as n,o as a,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const i="/media/Spring/15e03410944755.png",d=JSON.parse('{"title":"三级缓存是如何解决循环依赖的问题的？","description":"","frontmatter":{"title":"三级缓存是如何解决循环依赖的问题的？","tags":["Spring"]},"headers":[],"relativePath":"posts/article-cae24427e22b98.md","filePath":"posts/article-cae24427e22b98.md"}'),l={name:"posts/article-cae24427e22b98.md"};function t(c,s,r,o,h,g){return a(),e("div",null,[...s[0]||(s[0]=[p(`<h1 id="三级缓存是如何解决循环依赖的问题的" tabindex="-1">三级缓存是如何解决循环依赖的问题的？ <a class="header-anchor" href="#三级缓存是如何解决循环依赖的问题的" aria-label="Permalink to &quot;三级缓存是如何解决循环依赖的问题的？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p><strong>Spring中Bean的创建过程其实可以分成两步，第一步叫做实例化，第二步叫做初始化。</strong></p><p>实例化的过程只需要调用构造函数把对象创建出来并给他分配内存空间，而初始化则是给对象的属性进行赋值。</p><p>而Spring之所以可以解决循环依赖就是因为对象的初始化是可以延后的，也就是说，当我创建一个Bean ServiceA的时候，会先把这个对象实例化出来，然后再初始化其中的serviceB属性。</p><div class="language-sql vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">sql</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">@Service</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class ServiceA{</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">	@Autowired</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">	private</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> ServiceB serviceB;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">@Service</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class ServiceB{</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">	@Autowired</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">	private</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> ServiceA serviceA;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>而当一个对象只进行了实例化，但是还没有进行初始化时，我们称之为<strong>半成品对象</strong>。所以，所谓半成品对象，其实只是 bean 对象的一个空壳子，还没有进行属性注入和初始化。</p><p>当两个Bean在初始化过程中互相依赖的时候，如初始化A发现他依赖了B，继续去初始化B，发现他又依赖了A，那这时候怎么办呢？大致流程如下：</p><p><img src="`+i+`" alt="1696145328593-e6b49a1c-55c6-48ce-ab87-c67f88a76359.png"></p><p>通过以上方式，就通过引入三级缓存，解决了循环依赖的问题，在上述流程执行完之后，ServiceA和ServiceB都被成功的完成了实例化和初始化。</p><p>以下是DefaultSingletonBeanRegistry#getSingleton方法，代码中，包括一级缓存、二级缓存、三级缓存的处理逻辑，该方法是获取bean的单例实例对象的核心方法：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Nullable</span></span>
<span class="line"><span>protected Object getSingleton(String beanName, boolean allowEarlyReference) {</span></span>
<span class="line"><span>    // 首先从一级缓存中获取bean实例对象，如果已经存在，则直接返回</span></span>
<span class="line"><span>    Object singletonObject = this.singletonObjects.get(beanName);</span></span>
<span class="line"><span>    if (singletonObject == null &amp;&amp; isSingletonCurrentlyInCreation(beanName)) {</span></span>
<span class="line"><span>        // 如果一级缓存中不存在bean实例对象，而且当前bean正在创建中，则从二级缓存中获取bean实例对象</span></span>
<span class="line"><span>        singletonObject = this.earlySingletonObjects.get(beanName);</span></span>
<span class="line"><span>        if (singletonObject == null &amp;&amp; allowEarlyReference) {</span></span>
<span class="line"><span>            // 如果二级缓存中也不存在bean实例对象，并且允许提前引用，则需要在锁定一级缓存之前，</span></span>
<span class="line"><span>            // 先锁定二级缓存，然后再进行一系列处理</span></span>
<span class="line"><span>            synchronized (this.singletonObjects) {</span></span>
<span class="line"><span>                // 进行一系列安全检查后，再次从一级缓存和二级缓存中获取bean实例对象</span></span>
<span class="line"><span>                singletonObject = this.singletonObjects.get(beanName);</span></span>
<span class="line"><span>                if (singletonObject == null) {</span></span>
<span class="line"><span>                    singletonObject = this.earlySingletonObjects.get(beanName);</span></span>
<span class="line"><span>                    if (singletonObject == null) {</span></span>
<span class="line"><span>                        // 如果二级缓存中也不存在bean实例对象，则从三级缓存中获取bean的ObjectFactory，并创建bean实例对象</span></span>
<span class="line"><span>                        ObjectFactory&lt;?&gt; singletonFactory = this.singletonFactories.get(beanName);</span></span>
<span class="line"><span>                        if (singletonFactory != null) {</span></span>
<span class="line"><span>                            singletonObject = singletonFactory.getObject();</span></span>
<span class="line"><span>                            // 将创建好的bean实例对象存储到二级缓存中</span></span>
<span class="line"><span>                            this.earlySingletonObjects.put(beanName, singletonObject);</span></span>
<span class="line"><span>                            // 从三级缓存中移除bean的ObjectFactory</span></span>
<span class="line"><span>                            this.singletonFactories.remove(beanName);</span></span>
<span class="line"><span>                        }</span></span>
<span class="line"><span>                    }</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    return singletonObject;</span></span>
<span class="line"><span>}</span></span></code></pre></div><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><p><a href="./article-4d0a9dd08144fc.html">Spring解决循环依赖一定需要三级缓存吗？</a></p>`,14)])])}const k=n(l,[["render",t]]);export{d as __pageData,k as default};
