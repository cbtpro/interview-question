import{_ as a,o as i,c as n,a7 as e}from"./chunks/framework.CawFhvtN.js";const t="/media/%E7%BC%96%E7%A8%8B%E9%A2%98/d6d7a4e1ba1fb5.png",F=JSON.parse('{"title":"并发调三个方法，实现只要有一个成功就立即成功，否则等都失败才失败","description":"","frontmatter":{"title":"并发调三个方法，实现只要有一个成功就立即成功，否则等都失败才失败","tags":["编程题"]},"headers":[],"relativePath":"posts/article-b2548141cc4823.md","filePath":"posts/article-b2548141cc4823.md"}'),l={name:"posts/article-b2548141cc4823.md"};function p(c,s,h,k,r,o){return i(),n("div",null,[...s[0]||(s[0]=[e('<h1 id="并发调三个方法-实现只要有一个成功就立即成功-否则等都失败才失败" tabindex="-1">并发调三个方法，实现只要有一个成功就立即成功，否则等都失败才失败 <a class="header-anchor" href="#并发调三个方法-实现只要有一个成功就立即成功-否则等都失败才失败" aria-label="Permalink to &quot;并发调三个方法，实现只要有一个成功就立即成功，否则等都失败才失败&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>有的时候，我们需要实现这样的功能，比如说我们有多个黑名单需要校验，为了提升效率，需要并发执行，执行过程中，如果有结果先返回了，就判断他是否命中了黑名单，如果命中，则不用再等后续的其他请求了，直接拒绝即可，否则就要等所有的请求都返回，所有的返回都是通过，返回通过。</p><p>想要实现这个功能，可以借助<strong>CompletionService</strong>。</p><p>CompletionService是Java8的新增接口，JDK为其提供了一个实现类ExecutorCompletionService。这个类是为线程池中Task的执行结果服务的，即为Executor中Task返回Future而服务的。</p><p><strong>CompletionService的实现目标是任务先完成可优先获取到，即结果按照完成先后顺序排序。</strong></p><p><img src="'+t+`" alt="1691563743569-69729c6a-2b53-4e64-86fc-923314824ef0.png"></p><p>主要的代码实现如下：</p><div class="language-yaml vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">yaml</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">//先创建一个线程池</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">ScheduledExecutorService blackListCheckExecutorService = new ScheduledThreadPoolExecutor(20,</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">            new BasicThreadFactory.Builder().namingPattern(&quot;multi-black-list-decision-%d&quot;).build());</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            </span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">//定义一个CompletionService，返回值为boolean类型</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> </span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">CompletionService&lt;Boolean&gt; completionService = new ExecutorCompletionService&lt;&gt;(blackListCheckExecutorService);</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">//把要执行的任务提交给completionService</span></span>
<span class="line"><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">for (String blackListName</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> : </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">multiBlackListDecisionObject.getBlackListNames()) {</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">    completionService.submit(() -&gt; getData(new BlackListDecisionObject(multiBlackListDecisionObject, blackListName)) != null);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">try {</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">    int tasks = multiBlackListDecisionObject.getBlackListNames().size();</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">  	//再循环中不断尝试get返回结构</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">    while (tasks &gt; 0) {</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">        Future&lt;Boolean&gt; future = completionService.take();</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">        boolean result = future.get();</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">      	//拿到一个结果后就判断是否为true</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">      	//只要有一个为true直接返回true</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">        if (result) {</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">            return true;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">        tasks--;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">  	//都执行完之后，没有true，则最终返回一次false</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">    return false;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">catch (InterruptedException | ExecutionException e) {</span></span>
<span class="line"><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">    return false;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div>`,9)])])}const E=a(l,[["render",p]]);export{F as __pageData,E as default};
