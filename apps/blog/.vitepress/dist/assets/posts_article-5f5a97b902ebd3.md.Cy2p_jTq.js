import{_ as a,o as s,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"基于SpringEvent，实现同步转异步，解决定时任务扫表导致数据库连接池不够的问题","description":"","frontmatter":{"title":"基于SpringEvent，实现同步转异步，解决定时任务扫表导致数据库连接池不够的问题","tags":["项目难点&亮点"]},"headers":[],"relativePath":"posts/article-5f5a97b902ebd3.md","filePath":"posts/article-5f5a97b902ebd3.md"}'),t={name:"posts/article-5f5a97b902ebd3.md"};function l(i,n,r,c,o,d){return s(),e("div",null,[...n[0]||(n[0]=[p(`<h1 id="基于spring-event-实现同步转异步-解决定时任务扫表导致数据库连接池不够的问题" tabindex="-1">基于Spring Event，实现同步转异步，解决定时任务扫表导致数据库连接池不够的问题 <a class="header-anchor" href="#基于spring-event-实现同步转异步-解决定时任务扫表导致数据库连接池不够的问题" aria-label="Permalink to &quot;基于Spring Event，实现同步转异步，解决定时任务扫表导致数据库连接池不够的问题&quot;">​</a></h1><h3 id="背景" tabindex="-1">背景 <a class="header-anchor" href="#背景" aria-label="Permalink to &quot;背景&quot;">​</a></h3><p>有这样一个业务场景，作为一个金融产品，很多用户会在借款后发生逾期，每一笔逾期都是一笔单独的借据，在贷后催收环节中，需要基于用户维度做聚合，把多笔借据合并成一个案件进行统一的催收。</p><p>那么就需要一个把多笔借据合并成一个案件的操作。最开始采用的方案就是定时任务扫表，每天早上凌晨5-8点之间进行定时任务扫表，然后进行案件的合并。</p><p>但是随着业务量的增多，扫表经常会扫不完，于是业务上为了提效，把定时任务改为分布式任务，借助多实例进行批量扫表。</p><p>但是这样做就导致数据库扛不住了，数据库的连接池经常在跑任务的时候被打满。于是就需要想办法解决这个问题。</p><h3 id="技术选型" tabindex="-1">技术选型 <a class="header-anchor" href="#技术选型" aria-label="Permalink to &quot;技术选型&quot;">​</a></h3><p>关于这个问题，有挺多方案的。</p><p>首先就是可以选择分库分表，把原来的单独分成多个库，这样整体的连接数就多了，也就可以扛得住并发扫表了。但是这个方案比较重，分表后也会带来一系列问题。</p><p>于是考虑了另外一种方案，那就是基于&quot;同步转异步&quot;的思想，在借据生成的时候，就进行合并，而不是定时任务批量合并。</p><p>这样就可以把集中地流量分散到每一条借据生成的过程中，而且这个过程允许失败，一旦失败了，通过定时任务补偿即可。</p><p>但是这么做就会导致借据生成这部分逻辑很复杂，需要考虑到合并案件的事情，耦合性太深了。于是就基于Spring Event，把借据生成和案件合并进行解耦。</p><p>所以，整体方案就是基于Spring Event，实现同步转异步，解决定时任务扫表导致数据库连接池不够的问题。</p><p>在方案改造前，每次扫表需要处理的数据量有20万条，改造后，只需要1000左右的数据量需要扫表处理，大大提升系统的可用性。</p><h3 id="你做了什么" tabindex="-1">你做了什么 <a class="header-anchor" href="#你做了什么" aria-label="Permalink to &quot;你做了什么&quot;">​</a></h3><p>在借据生成的方法中，增加一个事件发送：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span></span></span>
<span class="line"><span>protected BaseManageResponse genenrateLoan(LoanGenerateEvent loanGenerateEvent) {</span></span>
<span class="line"><span>    BaseManageResponse manageResponse = new BaseManageResponse();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    try {</span></span>
<span class="line"><span>        //开启事务</span></span>
<span class="line"><span>        return transactionTemplate.execute(transactionStatus -&gt; {</span></span>
<span class="line"><span>            </span></span>
<span class="line"><span>            //核心逻辑执行</span></span>
<span class="line"><span>            doGenerateLoan(loanGenerateEvent);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            //发送一个案件入催完成的事件</span></span>
<span class="line"><span>            try {</span></span>
<span class="line"><span>                applicationContext.publishEvent(new CaseStartFinishEvent(loanGenerateEven));</span></span>
<span class="line"><span>            } catch (Exception e) {</span></span>
<span class="line"><span>                LOG.warn(&quot;publishLoanGenerateEventEvent failed&quot;, e);</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            //结果返回</span></span>
<span class="line"><span>            return manageResponse.successResponse(caseModel);</span></span>
<span class="line"><span>        });</span></span>
<span class="line"><span>    } catch (Exception e) {</span></span>
<span class="line"><span>        LoanGenerateStream existStream = queryExistStream(request);</span></span>
<span class="line"><span>        if (existStream != null) {</span></span>
<span class="line"><span>            return manageResponse.duplicatedResponse(existStream);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        throw e;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里在<code>applicationContext.publishEvent(new CaseStartFinishEvent(caseModel.getCaseItem()));</code>中发送一个事件，并且用try-catch包上，一旦失败了，不影响主流程。</p><p>然后再定义一个监听器，处理这个事件：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span></span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span> * 案件中心内部事件监听器</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>@Component</span></span>
<span class="line"><span>public class CollectionCaseEventListener {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    private CaseManageService caseManageService;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired</span></span>
<span class="line"><span>    private DistributeLockSupport distributeLockSupport;</span></span>
<span class="line"><span> </span></span>
<span class="line"><span>    @EventListener(CaseStartFinishEvent.class)</span></span>
<span class="line"><span>    @Async(&quot;caseStartFinishExecutor&quot;)</span></span>
<span class="line"><span>    public void onApplicationEvent(CaseStartFinishEvent event) {</span></span>
<span class="line"><span>        LoanGenerateEvent loanGenerateEvent = (LoanGenerateEvent) event.getSource();</span></span>
<span class="line"><span>        //加分布式锁，避免并发情况下导致创建多条案件</span></span>
<span class="line"><span>        if (!distributeLockSupport.acquireLock(loanGenerateEvent.getUserId(), loanGenerateEvent.getBizId(), 10000)) {</span></span>
<span class="line"><span>            return;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        try {</span></span>
<span class="line"><span>            CaseMergeEvent mergeEvent = new CaseMergeEvent();</span></span>
<span class="line"><span>            mergeEvent.setCaseItemId(loanGenerateEvent.getId());</span></span>
<span class="line"><span>            mergeEvent.setUserId(loanGenerateEvent.getUserId());</span></span>
<span class="line"><span>            mergeEvent.setUserIdType(loanGenerateEvent.getUserIdType());</span></span>
<span class="line"><span>            mergeEvent.setIdentifier(UUID.randomUUID().toString());</span></span>
<span class="line"><span>            mergeEvent.setProduct(loanGenerateEvent.getProduct());</span></span>
<span class="line"><span>            mergeEvent.setBizId(loanGenerateEvent.getBizId());</span></span>
<span class="line"><span>            mergeEvent.setBizDate(new Date());</span></span>
<span class="line"><span>            caseManageService.merge(mergeEvent);</span></span>
<span class="line"><span>            </span></span>
<span class="line"><span>        } finally {</span></span>
<span class="line"><span>            distributeLockSupport.releaseLock(loanGenerateEvent.getUserId(), loanGenerateEvent.getBizId());</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>这里主要有一个点需要提一下，就是加了分布式锁，避免并发导致重复。即一锁二查三更新。</p><h3 id="学习资料" tabindex="-1">学习资料 <a class="header-anchor" href="#学习资料" aria-label="Permalink to &quot;学习资料&quot;">​</a></h3><p><a href="./article-928cb9dfb6e50f.html">定时任务扫表的方案有什么缺点？</a></p><p><a href="./article-977d4728eae1ac.html">分库分表后会带来哪些问题？</a></p><p><a href="./article-ffd81a7f5190d5.html">在Spring中如何使用Spring Event做事件驱动</a></p><p><a href="./article-1c4da39ae2cd94.html">如何解决接口幂等的问题？</a></p>`,26)])])}const h=a(t,[["render",l]]);export{u as __pageData,h as default};
