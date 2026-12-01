import{_ as n,o as a,c as p,a7 as l}from"./chunks/framework.CawFhvtN.js";const t="/media/%E9%AB%98%E6%80%A7%E8%83%BD/e78b988c521abb.png",e="/media/%E9%AB%98%E6%80%A7%E8%83%BD/f250cbbee733c6.png",g=JSON.parse('{"title":"什么是布隆过滤器，实现原理是什么？","description":"","frontmatter":{"title":"什么是布隆过滤器，实现原理是什么？","tags":["高性能"]},"headers":[],"relativePath":"posts/article-36438781b7ca4e.md","filePath":"posts/article-36438781b7ca4e.md"}'),i={name:"posts/article-36438781b7ca4e.md"};function o(c,s,r,u,d,m){return a(),p("div",null,[...s[0]||(s[0]=[l('<h1 id="什么是布隆过滤器-实现原理是什么" tabindex="-1">什么是布隆过滤器，实现原理是什么？ <a class="header-anchor" href="#什么是布隆过滤器-实现原理是什么" aria-label="Permalink to &quot;什么是布隆过滤器，实现原理是什么？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>布隆过滤器是一种数据结构，用于快速检索一个元素是否可能存在于一个集合(bit 数组)中。</p><p>它的基本原理是利用多个哈希函数，将一个元素映射成多个位，然后将这些位设置为 1。当查询一个元素时，如果这些位都被设置为 1，则认为元素**<u>可能</u><strong>存在于集合中，否则</strong><u>肯定</u>**不存在。</p><p>所以，布隆过滤器可以准确的判断一个元素是否一定不存在，但是因为哈希冲突的存在，所以他没办法判断一个元素一定存在。只能判断可能存在。</p><p><img src="'+t+'" alt="1680881576213-a621153d-1d8c-412b-9234-de1766d018a5.png"></p><p>所以，布隆过滤器是存在误判的可能的，也就是当一个不存在的Hero元素，经过hash1、hash2和hash3之后，刚好和其他的值的哈希结果冲突了。那么就会被误判为存在，但是其实他并不存在。</p><p><img src="'+e+`" alt="1680881991368-ad74c9de-fdef-4f7e-b4be-aad8364718e5.png"></p><p>想要降低这种误判的概率，主要的办法就是降低哈希冲突的概率及引入更多的哈希算法。</p><p>下面是布隆过滤器的工作过程：</p><ol><li>初始化布隆过滤器</li></ol><p>在初始化布隆过滤器时，需要指定集合的大小和误判率。布隆过滤器内部包含一个bit数组和多个哈希函数，每个哈希函数都会生成一个索引值。</p><ol start="2"><li>添加元素到布隆过滤器</li></ol><p>要将一个元素添加到布隆过滤器中，首先需要将该元素通过多个哈希函数生成多个索引值，然后将这些索引值对应的位设置为 1。如果这些索引值已经被设置为 1，则不需要再次设置。</p><ol start="3"><li>查询元素是否存在于布隆过滤器中</li></ol><p>要查询一个元素是否存在于布隆过滤器中，需要将该元素通过多个哈希函数生成多个索引值，并判断这些索引值对应的位是否都被设置为 1。如果这些位都被设置为 1，则认为元素可能存在于集合中，否则肯定不存在。</p><p>布隆过滤器的主要优点是可以快速判断一个元素是否属于某个集合，并且可以在空间和时间上实现较高的效率。但是，它也存在一些<strong>缺点</strong>，例如：</p><ol><li>布隆过滤器在判断元素是否存在时，有一定的<strong>误判率</strong>。</li><li>布隆过滤器<strong>无法删除元素</strong>，因为删除一个元素需要将其对应的多个位设置为 0，但这些位可能被其他元素共享。</li></ol><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="应用场景" tabindex="-1">应用场景 <a class="header-anchor" href="#应用场景" aria-label="Permalink to &quot;应用场景&quot;">​</a></h2><p>布隆过滤器因为他的效率非常高，所以被广泛的使用，比较典型的场景有以下几个：</p><ol><li>网页爬虫：爬虫程序可以使用布隆过滤器来过滤掉已经爬取过的网页，避免重复爬取和浪费资源。</li><li>缓存系统：缓存系统可以使用布隆过滤器来判断一个查询是否可能存在于缓存中，从而减少查询缓存的次数，提高查询效率。布隆过滤器也经常用来解决缓存穿透的问题。</li><li>分布式系统：在分布式系统中，可以使用布隆过滤器来判断一个元素是否存在于分布式缓存中，避免在所有节点上进行查询，减少网络负载。</li><li>垃圾邮件过滤：布隆过滤器可以用于判断一个邮件地址是否在垃圾邮件列表中，从而过滤掉垃圾邮件。</li><li>黑名单过滤：布隆过滤器可以用于判断一个IP地址或手机号码是否在黑名单中，从而阻止恶意请求。</li></ol><h2 id="如何使用" tabindex="-1">如何使用 <a class="header-anchor" href="#如何使用" aria-label="Permalink to &quot;如何使用&quot;">​</a></h2><p>Java中可以使用第三方库来实现布隆过滤器，常见的有Google Guava库和Apache Commons库以及Redis。</p><p>如Guava：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import com.google.common.hash.BloomFilter;</span></span>
<span class="line"><span>import com.google.common.hash.Funnels;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class BloomFilterExample {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        // 创建布隆过滤器，预计插入100个元素，误判率为0.01</span></span>
<span class="line"><span>        BloomFilter&lt;String&gt; bloomFilter = BloomFilter.create(Funnels.stringFunnel(), 100, 0.01);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 插入元素</span></span>
<span class="line"><span>        bloomFilter.put(&quot;example&quot;);</span></span>
<span class="line"><span>        bloomFilter.put(&quot;666&quot;);</span></span>
<span class="line"><span>        bloomFilter.put(&quot;八股文&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 判断元素是否存在</span></span>
<span class="line"><span>        System.out.println(bloomFilter.mightContain(&quot;example&quot;)); // true</span></span>
<span class="line"><span>        System.out.println(bloomFilter.mightContain(&quot;王星星&quot;));  // false</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>Apache Commons：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import org.apache.commons.lang3.StringUtils;</span></span>
<span class="line"><span>import org.apache.commons.collections4.BloomFilter;</span></span>
<span class="line"><span>import org.apache.commons.collections4.functors.HashFunctionIdentity;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class BloomFilterExample {</span></span>
<span class="line"><span>    public static void main(String[] args) {</span></span>
<span class="line"><span>        // 创建布隆过滤器，预计插入100个元素，误判率为0.01</span></span>
<span class="line"><span>        BloomFilter&lt;String&gt; bloomFilter = new BloomFilter&lt;&gt;(HashFunctionIdentity.hashFunction(StringUtils::hashCode), 100, 0.01);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        bloomFilter.put(&quot;example&quot;);</span></span>
<span class="line"><span>        bloomFilter.put(&quot;666&quot;);</span></span>
<span class="line"><span>        bloomFilter.put(&quot;八股文&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>        // 判断元素是否存在</span></span>
<span class="line"><span>        System.out.println(bloomFilter.mightContain(&quot;example&quot;)); // true</span></span>
<span class="line"><span>        System.out.println(bloomFilter.mightContain(&quot;王星星&quot;));  // false</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>Redis中可以通过Bloom模块来使用，使用Redisson可以：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Config config = new Config();</span></span>
<span class="line"><span>config.useSingleServer().setAddress(&quot;redis://127.0.0.1:6379&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>RedissonClient redisson = Redisson.create(config);</span></span>
<span class="line"><span>RBloomFilter&lt;String&gt; bloomFilter = redisson.getBloomFilter(&quot;myfilter&quot;);</span></span>
<span class="line"><span>bloomFilter.tryInit(100, 0.01);</span></span>
<span class="line"><span>bloomFilter.add(&quot;example&quot;);</span></span>
<span class="line"><span>bloomFilter.add(&quot;666&quot;);</span></span>
<span class="line"><span>bloomFilter.add(&quot;八股文&quot;);</span></span>
<span class="line"><span>System.out.println(bloomFilter.contains(&quot;example&quot;));</span></span>
<span class="line"><span>System.out.println(bloomFilter.contains(&quot;王星星&quot;));</span></span>
<span class="line"><span>redisson.shutdown();</span></span></code></pre></div><p>首先创建一个RedissonClient对象，然后通过该对象获取一个RBloomFilter对象，使用tryInit方法来初始化布隆过滤器，<strong>指定了能添加的元素数量为100，误判率为0.01</strong>。然后，使用add方法将元素&quot;示例&quot;、&quot;666&quot;和&quot;八股文&quot;添加到布隆过滤器中，使用contains方法来检查元素是否存在于布隆过滤器中。</p><p>或者Jedis也可以：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Jedis jedis = new Jedis(&quot;localhost&quot;);</span></span>
<span class="line"><span>jedis.bfCreate(&quot;myfilter&quot;, 100, 0.01);</span></span>
<span class="line"><span>jedis.bfAdd(&quot;myfilter&quot;, &quot;example&quot;);</span></span>
<span class="line"><span>jedis.bfAdd(&quot;myfilter&quot;, &quot;666&quot;);</span></span>
<span class="line"><span>jedis.bfAdd(&quot;myfilter&quot;, &quot;八股文&quot;);</span></span>
<span class="line"><span>System.out.println(jedis.bfExists(&quot;myfilter&quot;, &quot;example&quot;));</span></span>
<span class="line"><span>System.out.println(jedis.bfExists(&quot;myfilter&quot;, &quot;王星星&quot;));</span></span>
<span class="line"><span>jedis.close();</span></span></code></pre></div><p>我们在实现布隆过滤器器的时候，<strong>都需要传入容量和误判率这两个参数，根据这些参数，会计算出需要的位数组大小和哈希函数数量。使得元素存入时能满足我们要求的误判率。</strong></p><hr><p>但是需要注意，这个容量并不是说存满了就不能继续存了，还可以继续存入，只不过随着添加到布隆过滤器中的元素数量接近或超过预期的容量，误判率会增加。（这个很好理解，bit 的位置是有限的，数量越多，存入的时候冲突就越高了）</p><hr><hr>`,38)])])}const b=n(i,[["render",o]]);export{g as __pageData,b as default};
