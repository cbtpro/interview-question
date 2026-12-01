import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const t="/media/Java%E5%9F%BA%E7%A1%80/2b23241ee5dcc4.png",l="/media/Java%E5%9F%BA%E7%A1%80/c3b9dc241021cf.jpeg",i="/media/Java%E5%9F%BA%E7%A1%80/df19aa5fb319b8.jpeg",o="/media/Java%E5%9F%BA%E7%A1%80/37dc53d1536a49.png",c="/media/Java%E5%9F%BA%E7%A1%80/268074c9e30142.jpeg",b=JSON.parse('{"title":"SimpleDateFormat是线程安全的吗？使用时应该注意什么？","description":"","frontmatter":{"title":"SimpleDateFormat是线程安全的吗？使用时应该注意什么？","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-5e8c93b44150a9.md","filePath":"posts/article-5e8c93b44150a9.md"}'),r={name:"posts/article-5e8c93b44150a9.md"};function m(d,a,h,u,g,D){return s(),p("div",null,[...a[0]||(a[0]=[e('<h1 id="simpledateformat是线程安全的吗-使用时应该注意什么" tabindex="-1">SimpleDateFormat是线程安全的吗？使用时应该注意什么？ <a class="header-anchor" href="#simpledateformat是线程安全的吗-使用时应该注意什么" aria-label="Permalink to &quot;SimpleDateFormat是线程安全的吗？使用时应该注意什么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>在日常开发中，我们经常会用到时间，我们有很多办法在Java代码中获取时间。但是不同的方法获取到的时间的格式都不尽相同，这时候就需要一种格式化工具，把时间显示成我们需要的格式。</p><p>最常用的方法就是使用SimpleDateFormat类。这是一个看上去功能比较简单的类，但是，一旦使用不当也有可能导致很大的问题。</p><p>在阿里巴巴Java开发手册中，有如下明确规定：</p><p><img src="'+t+`" alt="1673071467790-da4c1bfd-4aee-4441-832a-efb0009d11c9.png"></p><p>也就是说SimpleDateFormat是非线程安全的，所以在多线程场景中，不能使用SimpleDateFormat作为共享变量。</p><p>因为SimpleDateFormat中的format方法在执行过程中，会使用一个成员变量calendar来保存时间。</p><p>如果我们在声明SimpleDateFormat的时候，使用的是static定义的。那么这个SimpleDateFormat就是一个共享变量，随之，SimpleDateFormat中的calendar也就可以被多个线程访问到。</p><p>假设线程1刚刚执行完<code>calendar.setTime</code>把时间设置成2018-11-11，还没等执行完，线程2又执行了<code>calendar.setTime</code>把时间改成了2018-12-12。这时候线程1继续往下执行，拿到的<code>calendar.getTime</code>得到的时间就是线程2改过之后的。</p><p>想要保证线程安全，要么就是不要把SDF设置成成员变量，只设置成局部变量就行了，要不然就是加锁避免并发，或者使用JDK 1.8中的<strong>DateTimeFormatter</strong></p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="simpledateformat用法" tabindex="-1">SimpleDateFormat用法 <a class="header-anchor" href="#simpledateformat用法" aria-label="Permalink to &quot;SimpleDateFormat用法&quot;">​</a></h2><p>SimpleDateFormat是Java提供的一个格式化和解析日期的工具类。它允许进行格式化（日期 -&gt; 文本）、解析（文本 -&gt; 日期）和规范化。SimpleDateFormat 使得可以选择任何用户定义的日期-时间格式的模式。</p><p>在Java中，可以使用SimpleDateFormat的format方法，将一个Date类型转化成String类型，并且可以指定输出格式。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>// Date转String</span></span>
<span class="line"><span>Date data = new Date();</span></span>
<span class="line"><span>SimpleDateFormat sdf = new SimpleDateFormat(&quot;yyyy-MM-dd HH:mm:ss&quot;);</span></span>
<span class="line"><span>String dataStr = sdf.format(data);</span></span>
<span class="line"><span>System.out.println(dataStr);</span></span></code></pre></div><p>以上代码，转换的结果是：2018-11-25 13:00:00，日期和时间格式由&quot;日期和时间模式&quot;字符串指定。如果你想要转换成其他格式，只要指定不同的时间模式就行了。</p><p>在Java中，可以使用SimpleDateFormat的parse方法，将一个String类型转化成Date类型。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>// String转Data</span></span>
<span class="line"><span>System.out.println(sdf.parse(dataStr));</span></span></code></pre></div><h3 id="日期和时间模式表达方法" tabindex="-1">日期和时间模式表达方法 <a class="header-anchor" href="#日期和时间模式表达方法" aria-label="Permalink to &quot;日期和时间模式表达方法&quot;">​</a></h3><p>在使用SimpleDateFormat的时候，需要通过字母来描述时间元素，并组装成想要的日期和时间模式。常用的时间元素和字母的对应表如下：</p><p><img src="`+l+'" alt="15431240092595.jpg"></p><p>模式字母通常是重复的，其数量确定其精确表示。如下表是常用的输出格式的表示方法。</p><p><img src="'+i+`" alt="15431240361504.jpg"></p><h3 id="输出不同时区的时间" tabindex="-1">输出不同时区的时间 <a class="header-anchor" href="#输出不同时区的时间" aria-label="Permalink to &quot;输出不同时区的时间&quot;">​</a></h3><p>时区是地球上的区域使用同一个时间定义。以前，人们通过观察太阳的位置（时角）决定时间，这就使得不同经度的地方的时间有所不同（地方时）。1863年，首次使用时区的概念。时区通过设立一个区域的标准时间部分地解决了这个问题。</p><p>世界各个国家位于地球不同位置上，因此不同国家，特别是东西跨度大的国家日出、日落时间必定有所偏差。这些偏差就是所谓的时差。</p><p>现今全球共分为24个时区。由于使用上常常1个国家，或1个省份同时跨着2个或更多时区，为了照顾到行政上的方便，常将1个国家或1个省份划在一起。所以时区并不严格按南北直线来划分，而是按自然条件来划分。例如，中国幅员宽广，差不多跨5个时区，但为了使用方便简单，实际上在只用东八时区的标准时即北京时间为准。</p><p>由于不同的时区的时间是不一样的，甚至同一个国家的不同城市时间都可能不一样，所以，在Java中想要获取时间的时候，要重点关注一下时区问题。</p><p>默认情况下，如果不指明，在创建日期的时候，会使用当前计算机所在的时区作为默认时区，这也是为什么我们通过只要使用<code>new Date()</code>就可以获取中国的当前时间的原因。</p><p>那么，如何在Java代码中获取不同时区的时间呢？SimpleDateFormat可以实现这个功能。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>SimpleDateFormat sdf = new SimpleDateFormat(&quot;yyyy-MM-dd HH:mm:ss&quot;);</span></span>
<span class="line"><span>sdf.setTimeZone(TimeZone.getTimeZone(&quot;America/Los_Angeles&quot;));</span></span>
<span class="line"><span>System.out.println(sdf.format(Calendar.getInstance().getTime()));</span></span></code></pre></div><p>以上代码，转换的结果是： 2018-11-24 21:00:00 。既中国的时间是11月25日的13点，而美国洛杉矶时间比中国北京时间慢了16个小时（这还和冬夏令时有关系，就不详细展开了）。</p><blockquote><p>如果你感兴趣，你还可以尝试打印一下美国纽约时间（America/New_York）。纽约时间是2018-11-25 00:00:00。纽约时间比中国北京时间早了13个小时。</p></blockquote><p>当然，这不是显示其他时区的唯一方法，不过本文主要为了介绍SimpleDateFormat，其他方法暂不介绍了。</p><h2 id="simpledateformat线程安全性" tabindex="-1">SimpleDateFormat线程安全性 <a class="header-anchor" href="#simpledateformat线程安全性" aria-label="Permalink to &quot;SimpleDateFormat线程安全性&quot;">​</a></h2><p>由于SimpleDateFormat比较常用，而且在一般情况下，一个应用中的时间显示模式都是一样的，所以很多人愿意使用如下方式定义SimpleDateFormat：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Main {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private static SimpleDateFormat simpleDateFormat = new SimpleDateFormat(&quot;yyyy-MM-dd HH:mm:ss&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        simpleDateFormat.setTimeZone(TimeZone.getTimeZone(&quot;America/New_York&quot;));</span></span>
<span class="line"><span>        System.out.println(simpleDateFormat.format(Calendar.getInstance().getTime()));</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p><strong>这种定义方式，存在很大的安全隐患。</strong></p><h3 id="问题重现" tabindex="-1">问题重现 <a class="header-anchor" href="#问题重现" aria-label="Permalink to &quot;问题重现&quot;">​</a></h3><p>我们来看一段代码，以下代码使用线程池来执行时间输出。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>   public class Main {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 定义一个全局的SimpleDateFormat</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    private static SimpleDateFormat simpleDateFormat = new SimpleDateFormat(&quot;yyyy-MM-dd HH:mm:ss&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 使用ThreadFactoryBuilder定义一个线程池</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    private static ThreadFactory namedThreadFactory = new ThreadFactoryBuilder()</span></span>
<span class="line"><span>        .setNameFormat(&quot;demo-pool-%d&quot;).build();</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private static ExecutorService pool = new ThreadPoolExecutor(5, 200,</span></span>
<span class="line"><span>        0L, TimeUnit.MILLISECONDS,</span></span>
<span class="line"><span>        new LinkedBlockingQueue&lt;Runnable&gt;(1024), namedThreadFactory, new ThreadPoolExecutor.AbortPolicy());</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 定义一个CountDownLatch，保证所有子线程执行完之后主线程再执行</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    private static CountDownLatch countDownLatch = new CountDownLatch(100);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        //定义一个线程安全的HashSet</span></span>
<span class="line"><span>        Set&lt;String&gt; dates = Collections.synchronizedSet(new HashSet&lt;String&gt;());</span></span>
<span class="line"><span>        for (int i = 0; i &lt; 100; i++) {</span></span>
<span class="line"><span>            //获取当前时间</span></span>
<span class="line"><span>            Calendar calendar = Calendar.getInstance();</span></span>
<span class="line"><span>            int finalI = i;</span></span>
<span class="line"><span>            pool.execute(() -&gt; {</span></span>
<span class="line"><span>                    //时间增加</span></span>
<span class="line"><span>                    calendar.add(Calendar.DATE, finalI);</span></span>
<span class="line"><span>                    //通过simpleDateFormat把时间转换成字符串</span></span>
<span class="line"><span>                    String dateString = simpleDateFormat.format(calendar.getTime());</span></span>
<span class="line"><span>                    //把字符串放入Set中</span></span>
<span class="line"><span>                    dates.add(dateString);</span></span>
<span class="line"><span>                    //countDown</span></span>
<span class="line"><span>                    countDownLatch.countDown();</span></span>
<span class="line"><span>            });</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        //阻塞，直到countDown数量为0</span></span>
<span class="line"><span>        countDownLatch.await();</span></span>
<span class="line"><span>        //输出去重后的时间个数</span></span>
<span class="line"><span>        System.out.println(dates.size());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上代码，其实比较简单，很容易理解。就是循环一百次，每次循环的时候都在当前时间基础上增加一个天数（这个天数随着循环次数而变化），然后把所有日期放入一个<strong>线程安全的</strong>、<strong>带有去重功能</strong>的Set中，然后输出Set中元素个数。</p><blockquote><p>上面的例子我特意写的稍微复杂了一些，不过我几乎都加了注释。这里面涉及到了线程池的创建、CountDownLatch、lambda表达式、线程安全的HashSet等知识。感兴趣的朋友可以逐一了解一下。</p></blockquote><p>正常情况下，以上代码输出结果应该是100。但是实际执行结果是一个小于100的数字。</p><p>原因就是因为SimpleDateFormat作为一个非线程安全的类，被当做了共享变量在多个线程中进行使用，这就出现了线程安全问题。</p><p>在阿里巴巴Java开发手册的第一章第六节——并发处理中关于这一点也有明确说明：</p><p><img src="`+o+'" alt="guiyue2.png"></p><p>那么，接下来我们就来看下到底是为什么，以及该如何解决。</p><h3 id="线程不安全原因" tabindex="-1">线程不安全原因 <a class="header-anchor" href="#线程不安全原因" aria-label="Permalink to &quot;线程不安全原因&quot;">​</a></h3><p>通过以上代码，我们发现了在并发场景中使用SimpleDateFormat会有线程安全问题。其实，JDK文档中已经明确表明了SimpleDateFormat不应该用在多线程场景中：</p><blockquote><p>Date formats are not synchronized. It is recommended to create separate format instances for each thread. If multiple threads access a format concurrently, it must be synchronized externally.</p></blockquote><p>那么接下来分析下为什么会出现这种问题，SimpleDateFormat底层到底是怎么实现的？</p><p>我们跟一下SimpleDateFormat类中format方法的实现其实就能发现端倪。</p><p><img src="'+c+`" alt="15431313894397.jpg"></p><p>SimpleDateFormat中的format方法在执行过程中，会使用一个成员变量calendar来保存时间。这其实就是问题的关键。</p><p>由于我们在声明SimpleDateFormat的时候，使用的是static定义的。那么这个SimpleDateFormat就是一个共享变量，随之，SimpleDateFormat中的calendar也就可以被多个线程访问到。</p><p>假设线程1刚刚执行完<code>calendar.setTime</code>把时间设置成2018-11-11，还没等执行完，线程2又执行了<code>calendar.setTime</code>把时间改成了2018-12-12。这时候线程1继续往下执行，拿到的<code>calendar.getTime</code>得到的时间就是线程2改过之后的。</p><p>除了format方法以外，SimpleDateFormat的parse方法也有同样的问题。</p><p>所以，不要把SimpleDateFormat作为一个共享变量使用。</p><h3 id="如何解决" tabindex="-1">如何解决 <a class="header-anchor" href="#如何解决" aria-label="Permalink to &quot;如何解决&quot;">​</a></h3><p>前面介绍过了SimpleDateFormat存在的问题以及问题存在的原因，那么有什么办法解决这种问题呢？</p><p>解决方法有很多，这里介绍三个比较常用的方法。</p><p><strong>使用局部变量</strong></p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>for (int i = 0; i &lt; 100; i++) {</span></span>
<span class="line"><span>    //获取当前时间</span></span>
<span class="line"><span>    Calendar calendar = Calendar.getInstance();</span></span>
<span class="line"><span>    int finalI = i;</span></span>
<span class="line"><span>    pool.execute(() -&gt; {</span></span>
<span class="line"><span>        // SimpleDateFormat声明成局部变量</span></span>
<span class="line"><span>    SimpleDateFormat simpleDateFormat = new SimpleDateFormat(&quot;yyyy-MM-dd HH:mm:ss&quot;);</span></span>
<span class="line"><span>        //时间增加</span></span>
<span class="line"><span>        calendar.add(Calendar.DATE, finalI);</span></span>
<span class="line"><span>        //通过simpleDateFormat把时间转换成字符串</span></span>
<span class="line"><span>        String dateString = simpleDateFormat.format(calendar.getTime());</span></span>
<span class="line"><span>        //把字符串放入Set中</span></span>
<span class="line"><span>        dates.add(dateString);</span></span>
<span class="line"><span>        //countDown</span></span>
<span class="line"><span>        countDownLatch.countDown();</span></span>
<span class="line"><span>    });</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>SimpleDateFormat变成了局部变量，就不会被多个线程同时访问到了，就避免了线程安全问题。</p><p><strong>加同步锁</strong></p><p>除了改成局部变量以外，还有一种方法大家可能比较熟悉的，就是对于共享变量进行加锁。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>for (int i = 0; i &lt; 100; i++) {</span></span>
<span class="line"><span>    //获取当前时间</span></span>
<span class="line"><span>    Calendar calendar = Calendar.getInstance();</span></span>
<span class="line"><span>    int finalI = i;</span></span>
<span class="line"><span>    pool.execute(() -&gt; {</span></span>
<span class="line"><span>        //加锁</span></span>
<span class="line"><span>        synchronized (simpleDateFormat) {</span></span>
<span class="line"><span>            //时间增加</span></span>
<span class="line"><span>            calendar.add(Calendar.DATE, finalI);</span></span>
<span class="line"><span>            //通过simpleDateFormat把时间转换成字符串</span></span>
<span class="line"><span>            String dateString = simpleDateFormat.format(calendar.getTime());</span></span>
<span class="line"><span>            //把字符串放入Set中</span></span>
<span class="line"><span>            dates.add(dateString);</span></span>
<span class="line"><span>            //countDown</span></span>
<span class="line"><span>            countDownLatch.countDown();</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    });</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>通过加锁，使多个线程排队顺序执行。避免了并发导致的线程安全问题。</p><p>其实以上代码还有可以改进的地方，就是可以把锁的粒度再设置的小一点，可以只对<code>simpleDateFormat.format</code>这一行加锁，这样效率更高一些。</p><p><strong>使用ThreadLocal</strong></p><p>第三种方式，就是使用 ThreadLocal。 ThreadLocal 可以确保每个线程都可以得到单独的一个 SimpleDateFormat 的对象，那么自然也就不存在竞争问题了。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/**</span></span>
<span class="line"><span> * 使用ThreadLocal定义一个全局的SimpleDateFormat</span></span>
<span class="line"><span> */</span></span>
<span class="line"><span>private static ThreadLocal&lt;SimpleDateFormat&gt; simpleDateFormatThreadLocal = new ThreadLocal&lt;SimpleDateFormat&gt;() {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    protected SimpleDateFormat initialValue() {</span></span>
<span class="line"><span>        return new SimpleDateFormat(&quot;yyyy-MM-dd HH:mm:ss&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//用法</span></span>
<span class="line"><span>String dateString = simpleDateFormatThreadLocal.get().format(calendar.getTime());</span></span></code></pre></div><p>用 ThreadLocal 来实现其实是有点类似于缓存的思路，每个线程都有一个独享的对象，避免了频繁创建对象，也避免了多线程的竞争。</p><p>当然，以上代码也有改进空间，就是，其实SimpleDateFormat的创建过程可以改为延迟加载。这里就不详细介绍了。</p><p><strong>使用DateTimeFormatter</strong></p><p>如果是Java8应用，可以使用DateTimeFormatter代替SimpleDateFormat，这是一个线程安全的格式化工具类。就像官方文档中说的，这个类 simple beautiful strong immutable thread-safe。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>//解析日期</span></span>
<span class="line"><span>String dateStr= &quot;2016年10月25日&quot;;</span></span>
<span class="line"><span>DateTimeFormatter formatter = DateTimeFormatter.ofPattern(&quot;yyyy年MM月dd日&quot;);</span></span>
<span class="line"><span>LocalDate date= LocalDate.parse(dateStr, formatter);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>//日期转换为字符串</span></span>
<span class="line"><span>LocalDateTime now = LocalDateTime.now();</span></span>
<span class="line"><span>DateTimeFormatter format = DateTimeFormatter.ofPattern(&quot;yyyy年MM月dd日 hh:mm a&quot;);</span></span>
<span class="line"><span>String nowStr = now .format(format);</span></span>
<span class="line"><span>System.out.println(nowStr);</span></span></code></pre></div>`,79)])])}const F=n(r,[["render",m]]);export{b as __pageData,F as default};
