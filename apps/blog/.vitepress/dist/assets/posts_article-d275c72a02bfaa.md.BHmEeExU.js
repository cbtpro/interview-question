import{_ as a,o as n,c as p,a7 as i}from"./chunks/framework.CawFhvtN.js";const k=JSON.parse('{"title":"使用quartz定时任务实现支付单自动关单功能，并引入多线程+分段解决扫表延迟的问题","description":"","frontmatter":{"title":"使用quartz定时任务实现支付单自动关单功能，并引入多线程+分段解决扫表延迟的问题","tags":["项目难点&亮点"]},"headers":[],"relativePath":"posts/article-d275c72a02bfaa.md","filePath":"posts/article-d275c72a02bfaa.md"}'),e={name:"posts/article-d275c72a02bfaa.md"};function l(t,s,r,c,h,d){return n(),p("div",null,[...s[0]||(s[0]=[i(`<h1 id="使用quartz定时任务实现支付单自动关单功能-并引入多线程-分段解决扫表延迟的问题" tabindex="-1">使用quartz定时任务实现支付单自动关单功能，并引入多线程+分段解决扫表延迟的问题 <a class="header-anchor" href="#使用quartz定时任务实现支付单自动关单功能-并引入多线程-分段解决扫表延迟的问题" aria-label="Permalink to &quot;使用quartz定时任务实现支付单自动关单功能，并引入多线程+分段解决扫表延迟的问题&quot;">​</a></h1><h3 id="背景" tabindex="-1">背景 <a class="header-anchor" href="#背景" aria-label="Permalink to &quot;背景&quot;">​</a></h3><p>我负责的订单系统模块，有一个功能就是需要实现订单的到期自动关闭，这功能以前其实是有的，但是后来我发现经常有一些订单，明明已经到期了，但是还是没有正常被关闭，就导致已超时的订单后来有支付成功的情况。</p><p>后来经过排查，是因为之前的实现方式比较简单，是基于JDK自带的delayQueue实现的，大致的代码如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.util.concurrent.DelayQueue;</span></span>
<span class="line"><span>import java.util.concurrent.Delayed;</span></span>
<span class="line"><span>import java.util.concurrent.TimeUnit;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>class Order implements Delayed {</span></span>
<span class="line"><span>    private String orderId;</span></span>
<span class="line"><span>    private long createTime;</span></span>
<span class="line"><span>    private long closeTime;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public Order(String orderId, long delayInMinutes) {</span></span>
<span class="line"><span>        this.orderId = orderId;</span></span>
<span class="line"><span>        this.createTime = System.currentTimeMillis();</span></span>
<span class="line"><span>        this.closeTime = this.createTime + TimeUnit.MINUTES.toMillis(delayInMinutes);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public String getOrderId() {</span></span>
<span class="line"><span>        return orderId;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public long getDelay(TimeUnit unit) {</span></span>
<span class="line"><span>        long delay = closeTime - System.currentTimeMillis();</span></span>
<span class="line"><span>        return unit.convert(delay, TimeUnit.MILLISECONDS);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public int compareTo(Delayed other) {</span></span>
<span class="line"><span>        if (this == other) return 0;</span></span>
<span class="line"><span>        long diff = getDelay(TimeUnit.MILLISECONDS) - other.getDelay(TimeUnit.MILLISECONDS);</span></span>
<span class="line"><span>        return (int) (diff);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class OrderAutoCloser {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        DelayQueue&lt;Order&gt; delayQueue = new DelayQueue&lt;&gt;();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 创建订单并将其添加到DelayQueue中</span></span>
<span class="line"><span>        Order order1 = new Order(&quot;Order1&quot;, 30); // 30分钟后自动关闭</span></span>
<span class="line"><span>        Order order2 = new Order(&quot;Order2&quot;, 15); // 15分钟后自动关闭</span></span>
<span class="line"><span>        delayQueue.offer(order1);</span></span>
<span class="line"><span>        delayQueue.offer(order2);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 启动后台线程来处理订单关闭</span></span>
<span class="line"><span>        Thread closerThread = new Thread(() -&gt; {</span></span>
<span class="line"><span>            while (true) {</span></span>
<span class="line"><span>                try {</span></span>
<span class="line"><span>                    Order order = delayQueue.take();</span></span>
<span class="line"><span>                    System.out.println(&quot;Closing order: &quot; + order.getOrderId());</span></span>
<span class="line"><span>                    // 在这里执行订单关闭的逻辑</span></span>
<span class="line"><span>                } catch (InterruptedException e) {</span></span>
<span class="line"><span>                    e.printStackTrace();</span></span>
<span class="line"><span>                }</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        });</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        closerThread.start();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在创建订单的时候，就指定好自动关闭的时间，并且把订单放入delayQueue中，借助delayQueue来实现到期关闭的功能。</p><p>但是后来发现一个比较大的问题，那就是delayQueue是依托于JVM的，当应用崩溃了，或者正常的发布重启过程时，delayQueue就都没有了，这时候里面的订单就无法被关闭了。</p><h3 id="技术选型" tabindex="-1">技术选型 <a class="header-anchor" href="#技术选型" aria-label="Permalink to &quot;技术选型&quot;">​</a></h3><p>关于这个问题，其实就是实现一个订单的到期自动关闭的功能，实现的方式有很多，包括了自己扫表、依赖延迟消息、依赖Redis等。</p><p>各个方案都有自己的优缺点，但是因为我们这个订单量一开始其实并不大，所以就选择了一个最简单的方案就是自己用定时任务扫表的方式来实现。</p><p>这里用了Quartz，这是一个功能强大的调度框架，可以用于执行定时任务。</p><h3 id="具体实现" tabindex="-1">具体实现 <a class="header-anchor" href="#具体实现" aria-label="Permalink to &quot;具体实现&quot;">​</a></h3><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Component</span></span>
<span class="line"><span>public class OrderAutoCloseQuartz extends QuartzJobBean{</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Autowired </span></span>
<span class="line"><span>    private OrderMapper orderMapper;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    @Transactional </span></span>
<span class="line"><span>    protected void executeInternal(JobExecutionContext context) throws JobExecutionException {</span></span>
<span class="line"><span>        //扫描订单数据</span></span>
<span class="line"><span>      	//执行关单操作</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Configuration</span></span>
<span class="line"><span>public class OrderQuartzConfig {</span></span>
<span class="line"><span>    </span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public JobDetail orderjobDetail() {</span></span>
<span class="line"><span>        return JobBuilder</span></span>
<span class="line"><span>                .newJob(OrderAutoCloseQuartz.class) </span></span>
<span class="line"><span>                .withIdentity(&quot;orderAutoCloseQuartz&quot;) </span></span>
<span class="line"><span>                .storeDurably()</span></span>
<span class="line"><span>                .build();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Bean</span></span>
<span class="line"><span>    public Trigger orderTrigger() {</span></span>
<span class="line"><span>        CronScheduleBuilder scheduleBuilder </span></span>
<span class="line"><span>            = CronScheduleBuilder.cronSchedule(&quot;0 0/1 * * * ?&quot;);</span></span>
<span class="line"><span>       //调度器时钟,时间表达式，每隔一分钟执行一次</span></span>
<span class="line"><span>			return TriggerBuilder</span></span>
<span class="line"><span>                .newTrigger()</span></span>
<span class="line"><span>                .forJob(orderjobDetail())</span></span>
<span class="line"><span>                .withIdentity(&quot;orderAutoCloseQuartz&quot;)</span></span>
<span class="line"><span>                .withSchedule(scheduleBuilder).build();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上是使用Quartz实现定时任务扫表关单的部分代码，这个方案对于数据量少的订单关单是非常简单高效的。</p><p>但是如果随着业务量增大，那么一次扫表可能处理不完，那么就需要引入多线程，并行的执行。那么多线程在扫描的时候怎么避免扫描到重复的数据呢？有一个好的办法，就是可以通过分段的思想进行数据隔离。举个例子：</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Long minId </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> messageService.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getMinInitId</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">for</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">int</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> i</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;i</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">&lt;=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> threadPool.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">size</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();i</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">++</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">){</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    Long maxId </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> minId </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">+</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> segmentSize</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">*</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">i;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    List&lt;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">Message</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt; messages </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> messageService.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">scanInitMessages</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(minId,maxId);</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    proccee</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(messages);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    minId </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> maxId </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">+</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> 1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>那么就可以把以上这段代码，结合到定时任务执行的OrderAutoCloseQuartz中，在这里面进行多线程的扫表和处理。可以大大提升效率。</p><h3 id="学习资料" tabindex="-1">学习资料 <a class="header-anchor" href="#学习资料" aria-label="Permalink to &quot;学习资料&quot;">​</a></h3><p><a href="./article-8164d9aee22704.html">订单到期关闭如何实现</a></p><p><a href="./article-928cb9dfb6e50f.html">定时任务扫表的方案有什么缺点？</a></p>`,21)])])}const u=a(e,[["render",l]]);export{k as __pageData,u as default};
