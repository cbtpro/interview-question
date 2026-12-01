import{_ as n,o as s,c as e,a7 as l}from"./chunks/framework.CawFhvtN.js";const b=JSON.parse('{"title":"有了InheritableThreadLocal为啥还需要TransmittableThreadLocal？","description":"","frontmatter":{"title":"有了InheritableThreadLocal为啥还需要TransmittableThreadLocal？","tags":["Java并发"]},"headers":[],"relativePath":"posts/article-60d83f5303ed45.md","filePath":"posts/article-60d83f5303ed45.md"}'),t={name:"posts/article-60d83f5303ed45.md"};function p(i,a,c,r,o,d){return s(),e("div",null,[...a[0]||(a[0]=[l(`<h1 id="有了inheritablethreadlocal为啥还需要transmittablethreadlocal" tabindex="-1">有了InheritableThreadLocal为啥还需要TransmittableThreadLocal？ <a class="header-anchor" href="#有了inheritablethreadlocal为啥还需要transmittablethreadlocal" aria-label="Permalink to &quot;有了InheritableThreadLocal为啥还需要TransmittableThreadLocal？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>InheritableThreadLocal是用于主子线程之间参数传递的，但是，这种方式有一个问题，那就是必须要是在主线程中手动创建的子线程才可以，而现在池化技术非常普遍了，很多时候线程都是通过线程池进行创建和复用的，这时候InheritableThreadLocal就不行了。</p><p>TransmittableThreadLocal是阿里开源的一个方案 （开源地址：<a href="https://github.com/alibaba/transmittable-thread-local" target="_blank" rel="noreferrer">https://github.com/alibaba/transmittable-thread-local</a> ） ，这个类继承并加强InheritableThreadLocal类。用来实现线程之间的参数传递，一经常被用在以下场景中：</p><ol><li>分布式跟踪系统 或 全链路压测（即链路打标）</li><li>日志收集记录系统上下文</li><li>Session级Cache</li><li>应用容器或上层框架跨应用代码给下层SDK传递信息</li></ol><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="使用方式" tabindex="-1">使用方式 <a class="header-anchor" href="#使用方式" aria-label="Permalink to &quot;使用方式&quot;">​</a></h2><p>先需要导入依赖：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&lt;dependency&gt;</span></span>
<span class="line"><span>    &lt;groupId&gt;com.alibaba&lt;/groupId&gt;</span></span>
<span class="line"><span>    &lt;artifactId&gt;transmittable-thread-local&lt;/artifactId&gt;</span></span>
<span class="line"><span>    &lt;version&gt;2.14.2&lt;/version&gt;</span></span>
<span class="line"><span>&lt;/dependency&gt;</span></span></code></pre></div><p>对于简单的父子线程之间参数传递，可以用以下方式：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>TransmittableThreadLocal&lt;String&gt; context = new TransmittableThreadLocal&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 在父线程中设置</span></span>
<span class="line"><span>context.set(&quot;value-set-in-parent&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 在子线程中可以读取，值是&quot;value-set-in-parent&quot;</span></span>
<span class="line"><span>String value = context.get();</span></span></code></pre></div><p>如果在线程池中，可以用如下方式使用：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>TransmittableThreadLocal&lt;String&gt; context = new TransmittableThreadLocal&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 在父线程中设置</span></span>
<span class="line"><span>context.set(&quot;value-set-in-parent&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Runnable task = new RunnableTask();</span></span>
<span class="line"><span>// 额外的处理，生成修饰了的对象ttlRunnable</span></span>
<span class="line"><span>Runnable ttlRunnable = TtlRunnable.get(task);</span></span>
<span class="line"><span>executorService.submit(ttlRunnable);</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>// Task中可以读取，值是&quot;value-set-in-parent&quot;</span></span>
<span class="line"><span>String value = context.get();</span></span></code></pre></div><p>除了Runnable，Callable也支持：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>TransmittableThreadLocal&lt;String&gt; context = new TransmittableThreadLocal&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 在父线程中设置</span></span>
<span class="line"><span>context.set(&quot;value-set-in-parent&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Callable call = new CallableTask();</span></span>
<span class="line"><span>// 额外的处理，生成修饰了的对象ttlCallable</span></span>
<span class="line"><span>Callable ttlCallable = TtlCallable.get(call);</span></span>
<span class="line"><span>executorService.submit(ttlCallable);</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>// Call中可以读取，值是&quot;value-set-in-parent&quot;</span></span></code></pre></div><p>也可以直接用在线程池上，而不是Runnable和Callable上：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>ExecutorService executorService = ...</span></span>
<span class="line"><span>// 额外的处理，生成修饰了的对象executorService</span></span>
<span class="line"><span>executorService = TtlExecutors.getTtlExecutorService(executorService);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>TransmittableThreadLocal&lt;String&gt; context = new TransmittableThreadLocal&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 在父线程中设置</span></span>
<span class="line"><span>context.set(&quot;value-set-in-parent&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Runnable task = new RunnableTask();</span></span>
<span class="line"><span>Callable call = new CallableTask();</span></span>
<span class="line"><span>executorService.submit(task);</span></span>
<span class="line"><span>executorService.submit(call);</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>// Task或是Call中可以读取，值是&quot;value-set-in-parent&quot;</span></span>
<span class="line"><span>String value = context.get();</span></span></code></pre></div>`,17)])])}const u=n(t,[["render",p]]);export{b as __pageData,u as default};
