import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const l="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/5e1796d1d22adf.jpeg",t="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/e41cc3674b55b5.jpeg",i="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/a6322a7b57b289.jpeg",c="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/d3c0ceb5e2c85a.jpeg",o="/media/%E7%BA%BF%E4%B8%8A%E9%97%AE%E9%A2%98%E6%8E%92%E6%9F%A5/ef6899e7961f18.jpeg",P=JSON.parse('{"title":"CPU飙高问题排查过程（1）","description":"","frontmatter":{"title":"CPU飙高问题排查过程（1）","tags":["线上问题排查"]},"headers":[],"relativePath":"posts/article-a6696ae4113007.md","filePath":"posts/article-a6696ae4113007.md"}'),r={name:"posts/article-a6696ae4113007.md"};function d(u,a,h,g,b,m){return n(),p("div",null,[...a[0]||(a[0]=[e('<h1 id="cpu飙高问题排查过程-1" tabindex="-1">CPU飙高问题排查过程（1） <a class="header-anchor" href="#cpu飙高问题排查过程-1" aria-label="Permalink to &quot;CPU飙高问题排查过程（1）&quot;">​</a></h1><p><a href="./article-61c3ee669fccbb.html">什么是CPU利用率？怎么算的？</a></p><h3 id="问题发现" tabindex="-1">问题发现 <a class="header-anchor" href="#问题发现" aria-label="Permalink to &quot;问题发现&quot;">​</a></h3><p>前段时间我们新上了一个新的应用，因为流量一直不大，集群QPS大概只有5左右，写接口的rt在30ms左右。</p><p>因为最近接入了新的业务，业务方给出的数据是日常QPS可以达到2000，大促峰值QPS可能会达到1万。</p><p>所以，为了评估水位，我们进行了一次压测。压测在预发布环境执行。压测过程中发现，当单机QPS达到200左右时，接口的rt没有明显变化，但是CPU利用率急剧升高，直到被打满。</p><p><img src="'+l+`" alt="16165515783925-scaled.jpg"></p><p>压测停止后，CPU利用率立刻降了下来。</p><p>于是开始排查是什么导致了CPU的飙高。</p><h3 id="问题排查与解决" tabindex="-1">问题排查与解决 <a class="header-anchor" href="#问题排查与解决" aria-label="Permalink to &quot;问题排查与解决&quot;">​</a></h3><p>在压测期间，登录到机器，开始排查问题。</p><p>本案例的排查过程使用的阿里开源的Arthas工具进行的，不使用arthas，使用JDK自带的命令也是可以。</p><p>在开始排查之前，可以先看一下CPU的使用情况，最简单的就是使用top命令直接查看：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>top - 10:32:38 up 11 days, 17:56,  0 users,  load average: 0.84, 0.33, 0.18</span></span>
<span class="line"><span>Tasks:  23 total,   1 running,  21 sleeping,   0 stopped,   1 zombie</span></span>
<span class="line"><span>%Cpu(s): 95.5 us,  2.2 sy,  0.0 ni, 76.3 id,  0.0 wa,  0.0 hi,  0.0 si,  6.1 st</span></span>
<span class="line"><span>KiB Mem :  8388608 total,  4378768 free,  3605932 used,   403908 buff/cache</span></span>
<span class="line"><span>KiB Swap:        0 total,        0 free,        0 used.  4378768 avail Mem</span></span>
<span class="line"><span>   PID USER      PR  NI    VIRT    RES    SHR S  %CPU %MEM     TIME+ COMMAND  </span></span>
<span class="line"><span>   3480 admin     20   0 7565624   2.9g   8976 S  241.2 35.8 649:07.23 java  </span></span>
<span class="line"><span>   1502 root      20   0  401768  40228   9084 S   1.0  0.5  39:21.65 ilogtail</span></span>
<span class="line"><span>   181964 root      20   0 3756408 104392   8464 S   0.7  1.2   0:39.38 java   </span></span>
<span class="line"><span>   496 root      20   0 2344224  14108   4396 S   0.3  0.2  52:22.25 staragentd  </span></span>
<span class="line"><span>   1400 admin     20   0 2176952 229156   5940 S   0.3  2.7  31:13.13 java</span></span>
<span class="line"><span>   235514 root      39  19 2204632  15704   6844 S   0.3  0.2  55:34.43 argusagent</span></span>
<span class="line"><span>   236226 root      20   0   55836   9304   6888 S   0.3  0.1  12:01.91 systemd-journ</span></span></code></pre></div><p>可以看到，进程ID为3480的Java进程占用的CPU比较高，基本可以断定是应用代码执行过程中消耗了大量CPU，接下来开始排查具体是哪个线程，哪段代码比较耗CPU。</p><p>首先，下载Arthas命令：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>curl -L https://arthas.aliyun.com/install.sh | sh</span></span></code></pre></div><p>启动</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>./as.sh</span></span></code></pre></div><p>使用Arthas命令&quot;thread -n 3 -i 1000&quot;查看当前&quot;最忙&quot;（耗CPU）的三个线程：</p><p><img src="`+t+`" alt="16165659820207.jpg"></p><p>通过上面的堆栈信息，可以看出，占用CPU资源的线程主要是卡在JDBC底层的TCP套接字读取上。连续执行了很多次，发现很多线程都是卡在这个地方。</p><p>通过分析调用链，发现这个地方是我代码中有数据库的insert，并且使用TDDL来创建sequence，在sequence的创建过程中需要和数据库有交互。</p><p>但是，基于对TDDL的了解，TDDL每次从数据库中查询sequence序列的时候，默认会取出1000条，缓存在本地，只有用完之后才会再从数据库获取下一个1000条序列。</p><p>按理说我们的压测QPS只有300左右，不应该这么频繁的何数据库交互才对。但是，经过多次使用arthas的查看，发现大部分CPU都耗尽在这里。</p><p>于是开始排查代码问题。最终发现了一个很傻的问题，那就是我们的sequence创建和使用有问题：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public Long insert(T dataObject) {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    if (dataObject.getId() == null) {</span></span>
<span class="line"><span>        Long id = next();</span></span>
<span class="line"><span>        dataObject.setId(id);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    if (sqlSession.insert(getNamespace() + &quot;.insert&quot;, dataObject) &gt; 0) {</span></span>
<span class="line"><span>        return dataObject.getId();</span></span>
<span class="line"><span>    } else {</span></span>
<span class="line"><span>        return null;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public Sequence sequence() {</span></span>
<span class="line"><span>    return SequenceBuilder.create()</span></span>
<span class="line"><span>        .name(getTableName())</span></span>
<span class="line"><span>        .sequenceDao(sequenceDao)</span></span>
<span class="line"><span>        .build();</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span> * 获取下一个主键ID</span></span>
<span class="line"><span> *</span></span>
<span class="line"><span> * @return</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>protected Long next() {</span></span>
<span class="line"><span>    try {</span></span>
<span class="line"><span>        return sequence().nextValue();</span></span>
<span class="line"><span>    } catch (SequenceException e) {</span></span>
<span class="line"><span>        throw new RuntimeException(e);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>是因为，我们每次insert语句都重新build了一个新的sequence，这就导致本地缓存就被丢掉了，所以每次都会去数据库中重新拉取1000条，但是只是用了一条，下一次就又重新取了1000条，周而复始。</p><p>于是，调整了代码，把Sequence实例的生成改为在应用启动时初始化一次。这样后面在获取sequence的时候，不会每次都和数据库交互，而是先查本地缓存，本地缓存的耗尽了才会再和数据库交互，获取新的sequence。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public abstract class BaseMybatisDAO implements InitializingBean {</span></span>
<span class="line"><span>        @Override</span></span>
<span class="line"><span>        public void afterPropertiesSet() throws Exception {</span></span>
<span class="line"><span>            sequence = SequenceBuilder.create().name(getTableName()).sequenceDao(sequenceDao).build();</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span></code></pre></div><p>通过实现InitializingBean，并且重写afterPropertiesSet()方法，在这个方法中进行Sequence的初始化。</p><p>改完以上代码，提交进行验证。通过监控数据可以看出优化后，数据库的读RT有明显下降：</p><p><img src="`+i+'" alt="16165777571485.jpg"></p><p>sequence的写操作QPS也有明显下降：</p><p><img src="'+c+'" alt="16165777883205.jpg"></p><p>于是我们开始了新的一轮压测，但是发现，CPU的使用率还是很高，压测的QPS还是上不去，于是重新使用Arthas查看线程的情况。</p><p><img src="'+o+'" alt="16165667534840.jpg"></p><p>发现了一个新的比较耗费CPU的线程的堆栈，这里面主要是因为我们用到了一个联调工具，该工具预发布默认开启了TDDL的采集（官方文档中描述为预发布默认不开启TDDL采集，但是实际上会采集）。</p><p>这个工具在打印日志过程中会进行脱敏，脱敏框架会调用Google的re2j进行正则表达式的匹配。</p><p>因为我的操作中TDDL操作比较多，默认采集大量TDDL日志并且进行脱敏处理，确实比较耗费CPU。</p><p>所以，通过在预发布中关闭DP对TDDL的采集，即可解决该问题。</p><h3 id="总结与思考" tabindex="-1">总结与思考 <a class="header-anchor" href="#总结与思考" aria-label="Permalink to &quot;总结与思考&quot;">​</a></h3><p>本文总结了一次线上CPU飙高的问题排查过程，其实问题都不难，并且还挺傻的，但是这个排查过程是值得大家学习的。</p><p>其实在之前自己排查过很多次CPU飙高的问题，这次也是按照老方法进行排查，但是刚开始并没有发现太大的问题，只是以为是流量升高导致数据库操作变多的正常现象。</p><p>期间又多方查证（通过arthas查看sequence的获取内容、通过数据库查看最近插入的数据的主键ID等）才发现是TDDL的Sequence的初始化机制有问题。</p><p>在解决了这个问题之后，以为彻底解决问题，结果又遇到了DP采集TDDL日志导致CPU飙高，最终再次解决后有了明显提升。</p><p>所以，事出反常必有妖，排查问题就是一个抽丝剥茧的过程。</p>',47)])])}const q=s(r,[["render",d]]);export{P as __pageData,q as default};
