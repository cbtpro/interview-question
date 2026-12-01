import{_ as s,o as n,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const i="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/10e3fee38c1f66.png",l="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/2d183820d2eb66.png",t="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/c14fb84d54ed65.png",c="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/50bab139726370.png",o="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/36ec19d5ad7cdc.svg",r="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/bd924a1298fcef.png",d="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/850a87cd58008d.svg",h="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/06ff9b5a479d74.png",b="/media/%E5%85%B6%E4%BB%96%E4%B8%93%E5%B1%9E%E5%86%85%E5%AE%B9/8700a3a8c14308.svg",k=JSON.parse('{"title":"交易主链路提供风控决策要求RT5ms的技术方案","description":"","frontmatter":{"title":"交易主链路提供风控决策要求RT5ms的技术方案","tags":["其他专属内容"]},"headers":[],"relativePath":"posts/article-3669da44ed09be.md","filePath":"posts/article-3669da44ed09be.md"}'),u={name:"posts/article-3669da44ed09be.md"};function m(g,a,E,f,B,C){return n(),e("div",null,[...a[0]||(a[0]=[p('<h1 id="交易主链路提供风控决策要求rt-5ms的技术方案" tabindex="-1">交易主链路提供风控决策要求RT 5ms的技术方案 <a class="header-anchor" href="#交易主链路提供风控决策要求rt-5ms的技术方案" aria-label="Permalink to &quot;交易主链路提供风控决策要求RT 5ms的技术方案&quot;">​</a></h1><h2 id="背景" tabindex="-1">背景 <a class="header-anchor" href="#背景" aria-label="Permalink to &quot;背景&quot;">​</a></h2><p>我在淘天集团的金融风控技术团队，我们需要支撑某个金融产品，在下单核心链路上进行风控的决策，但是上游给我们的RT只有5ms。我们之前的决策链路还是比较复杂的，上下游包含了多个系统，想要抗住这5ms的RT基本上是不可能的。</p><p>为了实现这个要求，我们单独做了一个前置决策，专门用来支持交易核心链路上的金融产品的风险防控及价格咨询。为了尽可能的提升性能，我们在过程中做了很多事情。最近业务已经上线了，也做了压测，基本满足了要求。于是总结一下本次的技术改造过程。</p><h2 id="压测数据" tabindex="-1">压测数据 <a class="header-anchor" href="#压测数据" aria-label="Permalink to &quot;压测数据&quot;">​</a></h2><p>机器：4台<br> QPS：600（更新：同样的配置，后来我压到了3000，完全扛得住）<br> RT：2.38ms</p><p><img src="'+i+'" alt="1700992927382-bb098bb4-381a-46f8-a742-25b513f123e3.png"></p><p><img src="'+l+'" alt="1700992927430-59477216-c445-4932-a57a-7d2376946d21.png"></p><p>CPU：2.95%<br> MEM：29%<br> LOAD：0.05-0.25</p><p><img src="'+t+'" alt="1700992840224-61e4ee99-2629-4627-9b6d-ec113f5b551a.png"></p><p><img src="'+c+'" alt="1700992855459-917f4e6e-17a9-47a6-b6e7-c85a847ecaae.png"></p><h2 id="调用链路" tabindex="-1">调用链路 <a class="header-anchor" href="#调用链路" aria-label="Permalink to &quot;调用链路&quot;">​</a></h2><p><img src="'+o+'" alt="fc529fa64b94a3ed442084f510f9a25f.svg"></p><h2 id="技术方案" tabindex="-1">技术方案 <a class="header-anchor" href="#技术方案" aria-label="Permalink to &quot;技术方案&quot;">​</a></h2><p>整体的技术方案，主要做了这么多事情：<strong>独立部署+单元化架构+内存决策+多级缓存+异步日志+批量读取+数据预读</strong></p><h3 id="独立部署-单元化架构" tabindex="-1">独立部署+单元化架构 <a class="header-anchor" href="#独立部署-单元化架构" aria-label="Permalink to &quot;独立部署+单元化架构&quot;">​</a></h3><p>单独创建一个应用，做单元化部署，避免和其他业务之间互相影响，可以快速迭代进行发布。</p><p><a href="./article-8b6477c47a8e93.html">什么是单元化架构？</a></p><p>前置决策：包含风控、定价等金融决策功能。<br> 同单元网络延迟：同机房0.2ms，跨机房0.8ms</p><h3 id="内存决策" tabindex="-1">内存决策 <a class="header-anchor" href="#内存决策" aria-label="Permalink to &quot;内存决策&quot;">​</a></h3><p>放弃原来的链路，改为内部自决策。数据从缓存读取，决策在内存进行。不外调，不外查。</p><h3 id="多级缓存" tabindex="-1">多级缓存 <a class="header-anchor" href="#多级缓存" aria-label="Permalink to &quot;多级缓存&quot;">​</a></h3><p><img src="'+r+'" alt="1700992927425-d79c24ee-029c-4fe1-93fe-bacbcbcde12e.png"></p><p>本地缓存：Caffeine</p><ul><li>保存最近的决策因子——名单值<br> Tair客户端本地缓存：tair local cache</li><li>热点检测，针对热点数据做本地缓存<br> Tair分布式缓存：LDB</li><li>分布式缓存，做缓存数据持久化及一致性保障</li></ul><p><img src="'+d+`" alt="300dfcb3a9fefc10bc7e678995849ca4.svg"></p><p>代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Override</span></span>
<span class="line"><span>public DecisionContext initContext(List&lt;RiskAdmitRequest&gt; riskAdmitRequests, String localCacheNamespace, int remoteCacheNamespace) {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    DecisionContext decisionContext = new DecisionContext();</span></span>
<span class="line"><span>    //初始化上下文</span></span>
<span class="line"><span>    decisionContext.setLocalCacheNamespace(localCacheNamespace);</span></span>
<span class="line"><span>    decisionContext.setRemoteCacheNamespace(remoteCacheNamespace);</span></span>
<span class="line"><span>    DecisionConfig decisionConfig = decisionConfigProperties.getDecisionConfig(localCacheNamespace);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    //key添加</span></span>
<span class="line"><span>    enrichKeys(decisionContext, riskAdmitRequests, decisionConfig);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    //从本地缓存中查询</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    fetchLocalCache(decisionContext);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    //从分布式缓存中查询</span></span>
<span class="line"><span>    fetchRemoteCache(decisionContext);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    if (logger.isInfoEnabled()) {</span></span>
<span class="line"><span>        logger.info(decisionContext.printLog());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    return decisionContext;</span></span>
<span class="line"><span>}</span></span></code></pre></div><h4 id="缓存更新方案" tabindex="-1">缓存更新方案 <a class="header-anchor" href="#缓存更新方案" aria-label="Permalink to &quot;缓存更新方案&quot;">​</a></h4><p>离线数仓直接通过定时任务写数据到tair缓存中。（这里用了内部工具，就不展开说了）</p><p>任务调度：1200万数据，耗时7分钟</p><h4 id="缓存替换方案" tabindex="-1">缓存替换方案 <a class="header-anchor" href="#缓存替换方案" aria-label="Permalink to &quot;缓存替换方案&quot;">​</a></h4><p>采用增量更新，每天全量刷进LDB缓存中，数据不做主动删除。可避免和解决以下问题：<br> 1、如果当日调度失败，不会导致缓存被击穿。<br> 2、不需要做版本切换，版本切换和数据同步无法保证原子性，时效性也无法保证<br> 3、避免缓存刷新过程对应用自身造成影响</p><p>主要SQL如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>-- 买家黑名单</span></span>
<span class="line"><span>insert overwrite table  tao_decision_cache  PARTITION(ds = &#39;\${bizdate}&#39;)</span></span>
<span class="line"><span>SELECT  CONCAT(&quot;JBZ_BL_BYR_&quot; , user_id) as key</span></span>
<span class="line"><span>        ,CASE    blk_flag</span></span>
<span class="line"><span>                WHEN &#39;Y&#39; THEN code_str</span></span>
<span class="line"><span>                ELSE NULL</span></span>
<span class="line"><span>        END AS value</span></span>
<span class="line"><span>FROM    b2b_risk.dwi_cf_tb_byr_jbz_item_detail_black_list_df</span></span>
<span class="line"><span>WHERE   ds = &#39;\${bizdate}&#39;</span></span></code></pre></div><p>产出数据如下：</p><p><img src="`+h+`" alt="1700992927948-66ee0c69-86d3-4ceb-9bdb-c6285f0d5f16.png"></p><p>直接把当日分区中的所有数据，直接刷入到Tair中，value为\\N时会自动删除数据</p><h4 id="why-ldb" tabindex="-1">Why LDB <a class="header-anchor" href="#why-ldb" aria-label="Permalink to &quot;Why LDB&quot;">​</a></h4><p>1、Redis 3.0 不支持单元化部署，需要自己拉多个集群，进行同步配置。<br> 2、Redis 3.0 贵，同样规格，是LDB的几倍价格<br> 3、LDB也能满足性能要求</p><h4 id="tair-local-cache" tabindex="-1">tair local cache <a class="header-anchor" href="#tair-local-cache" aria-label="Permalink to &quot;tair local cache&quot;">​</a></h4><p>本地创建了基于LRU的队列（使用LinkedHashMap实现），通过过期时间和队列大小两个方面对缓存entry的剔除进行控制。当达到队列大小阀值时，新进的entry会被LRU算法淘汰；当entry在队列中存在时间超过过期时间阀值时，也会被淘汰。</p><p>缺点：数据一致性问题</p><h3 id="异步日志" tabindex="-1">异步日志 <a class="header-anchor" href="#异步日志" aria-label="Permalink to &quot;异步日志&quot;">​</a></h3><p>使用异步日志进行输出时，日志输出语句与业务逻辑语句并不是在同一个线程中运行，而是有专门的线程用于进行日志输出操作，处理业务逻辑的主线程不用等待即可执行后续业务逻辑。这样即使日志没有完成输出，也不会影响程序的主业务，从而提高了程序的性能。</p><p>logback异步输出日志是通过AsyncAppender实现的。Logback的异步输出采用生产者消费者的模式，将生成的日志放入消息队列中，并将创建一个线程用于输出日志事件。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>  &lt;appender name=&quot;ASYNC-APPLICATION&quot; class=&quot;ch.qos.logback.classic.AsyncAppender&quot;&gt;</span></span>
<span class="line"><span>      &lt;discardingThreshold&gt;0&lt;/discardingThreshold&gt;</span></span>
<span class="line"><span>      &lt;queueSize&gt;512&lt;/queueSize&gt;</span></span>
<span class="line"><span>      &lt;neverBlock&gt;true&lt;/neverBlock&gt;</span></span>
<span class="line"><span>      &lt;appender-ref ref=&quot;APPLICATION&quot;/&gt;</span></span>
<span class="line"><span>  &lt;/appender&gt;</span></span></code></pre></div><h3 id="批量读取" tabindex="-1">批量读取 <a class="header-anchor" href="#批量读取" aria-label="Permalink to &quot;批量读取&quot;">​</a></h3><p>因为一次决策需要涉及到多个数据指标的读取，于是在缓存中读取key时，采用批量读取的方式。可以减少网络开销。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>  /**</span></span>
<span class="line"><span>   * Returns a map of the values associated with the {@code keys} in this cache. The returned map</span></span>
<span class="line"><span>   * will only contain entries which are already present in the cache.</span></span>
<span class="line"><span>   * &lt;p&gt;</span></span>
<span class="line"><span>   * Note that duplicate elements in {@code keys}, as determined by {@link Object#equals}, will be</span></span>
<span class="line"><span>   * ignored.</span></span>
<span class="line"><span>   *</span></span>
<span class="line"><span>   * @param keys the keys whose associated values are to be returned</span></span>
<span class="line"><span>   * @return the unmodifiable mapping of keys to values for the specified keys found in this cache</span></span>
<span class="line"><span>   * @throws NullPointerException if the specified collection is null or contains a null element</span></span>
<span class="line"><span>   */</span></span>
<span class="line"><span></span></span>
<span class="line"><span>com.github.benmanes.caffeine.cache.Cache#getAllPresent</span></span></code></pre></div><h3 id="数据预读" tabindex="-1">数据预读 <a class="header-anchor" href="#数据预读" aria-label="Permalink to &quot;数据预读&quot;">​</a></h3><p>在决策前，先把需要的数据准备好，先进行数据的预读准备，然后进行决策。在做这个过程中，通过Future来进行并发执行。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>//前置校验</span></span>
<span class="line"><span>riskDecisionStrategyService.preCheck(request, decisionCode);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//初始化上下文</span></span>
<span class="line"><span>Future&lt;DecisionContext&gt; decisionContext = decisionInitContextPool.submit(() -&gt; {</span></span>
<span class="line"><span>    return riskDecisionStrategyService.initContext(ImmutableList.of(request), decisionCode, remoteCacheNamespace);</span></span>
<span class="line"><span>});</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//执行决策</span></span>
<span class="line"><span>RiskAdmitResponse response = riskDecisionStrategyService.admit(request, decisionContext);</span></span></code></pre></div><h4 id="traceid透传" tabindex="-1">traceId透传 <a class="header-anchor" href="#traceid透传" aria-label="Permalink to &quot;traceId透传&quot;">​</a></h4><p>线程池中，traceId会丢失，试了多种方式，包括TTL、logback-mdc-ttl等均不生效，于是手动设置：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>RpcContext_inner rpcContext = EagleEye.getRpcContext();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//初始化上下文</span></span>
<span class="line"><span>Future&lt;DecisionContext&gt; decisionContext = decisionInitContextPool.submit(() -&gt; {</span></span>
<span class="line"><span>    EagleEye.setRpcContext(rpcContext);</span></span>
<span class="line"><span>    return riskDecisionStrategyService.initContext(ImmutableList.of(request), decisionCode, remoteCacheNamespace);</span></span>
<span class="line"><span>});</span></span></code></pre></div><h3 id="缓存重建" tabindex="-1">缓存重建 <a class="header-anchor" href="#缓存重建" aria-label="Permalink to &quot;缓存重建&quot;">​</a></h3><p>本来想在业务中使用BloomFilter，但是后来发现数据量并不大，于是并没有使用，</p><p>BloomFilter的特点就是基于BitMap实现，占用内存小、但是有一定的误判率，适合黑名单场景，但是不支持删除，只支持添加，只能进行重建。</p><p>于是设计了BloomFilter的缓存重建策略：</p><p><img src="`+b+`" alt="78a8b4cae736f4764047fd4acb802502.svg"></p><h3 id="规则配置" tabindex="-1">规则配置 <a class="header-anchor" href="#规则配置" aria-label="Permalink to &quot;规则配置&quot;">​</a></h3><p>基于Yaml文件配置出风控决策规则，可以做到规则集中配置、可视化、易调整：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>decisions:</span></span>
<span class="line"><span>  - product: JBZ</span></span>
<span class="line"><span>    method: admit</span></span>
<span class="line"><span>    scene: RENDER_ADMIT</span></span>
<span class="line"><span>    cacheName: JBZ_admit_RENDER_ADMIT</span></span>
<span class="line"><span>    blackList:</span></span>
<span class="line"><span>      - name: buyerId</span></span>
<span class="line"><span>        localCache:</span></span>
<span class="line"><span>          cacheType: CAFFEINE</span></span>
<span class="line"><span>          rebuild: false</span></span>
<span class="line"><span>#          cacheType: BLOOM_FILTER</span></span>
<span class="line"><span>#          rebuild: true</span></span>
<span class="line"><span>#          expectedInsertions: 300000000</span></span>
<span class="line"><span>#          fpp: 0.01</span></span>
<span class="line"><span>#          rebuildFilePath: risk/jbz/</span></span>
<span class="line"><span>#          filePrefix: buyer_black_list__</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        prefix: JBZ_BL_BYR_</span></span>
<span class="line"><span>        keyPropertyPath: $.buyerId</span></span>
<span class="line"><span>        required: true</span></span>
<span class="line"><span>      - name: buyerSellerId</span></span>
<span class="line"><span>        localCache:</span></span>
<span class="line"><span>          cacheType: CAFFEINE</span></span>
<span class="line"><span>          rebuild: false</span></span>
<span class="line"><span>        prefix: JBZ_BL_BYR_SLR_</span></span>
<span class="line"><span>        keyPropertyPath: $.buyerSellerId</span></span>
<span class="line"><span>        required: true</span></span>
<span class="line"><span>      - name: phone</span></span>
<span class="line"><span>        localCache:</span></span>
<span class="line"><span>          cacheType: CAFFEINE</span></span>
<span class="line"><span>          rebuild: false</span></span>
<span class="line"><span>        prefix: JBZ_BL_TEL_</span></span>
<span class="line"><span>        keyPropertyPath: $.extendInfo.phone</span></span>
<span class="line"><span>        keyEncryptionAlgorithm: MD5_LOWER</span></span>
<span class="line"><span>        required: true</span></span>
<span class="line"><span>#    valueMatch:</span></span>
<span class="line"><span>#      - name: SKU_PRICE</span></span>
<span class="line"><span>#        localCache:</span></span>
<span class="line"><span>#          cacheType: CAFFEINE</span></span>
<span class="line"><span>#          rebuild: false</span></span>
<span class="line"><span>#        prefix: JBZ_PRC_SKU_</span></span>
<span class="line"><span>#        upperLimit: 1.5</span></span>
<span class="line"><span>#        keyPropertyPath: $.extendInfo.skuId</span></span>
<span class="line"><span>#        valuePropertyPath: $.extendInfo.skuPrice</span></span>
<span class="line"><span>#        required: false</span></span></code></pre></div><h4 id="参数解析" tabindex="-1">参数解析 <a class="header-anchor" href="#参数解析" aria-label="Permalink to &quot;参数解析&quot;">​</a></h4><p>基于JSONPath进行参数解析，在配置文件中只需要配置参数读取的路径即可，如$.buyerId 、 $.extendInfo.phone等。</p>`,66)])])}const x=s(u,[["render",m]]);export{k as __pageData,x as default};
