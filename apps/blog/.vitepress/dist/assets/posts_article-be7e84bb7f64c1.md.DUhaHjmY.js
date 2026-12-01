import{_ as n,o as a,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const i="/media/%E5%9C%BA%E6%99%AF%E9%A2%98/18f9fafaeed220.png",m=JSON.parse('{"title":"如何用Redis实现朋友圈点赞功能？","description":"","frontmatter":{"title":"如何用Redis实现朋友圈点赞功能？","tags":["场景题"]},"headers":[],"relativePath":"posts/article-be7e84bb7f64c1.md","filePath":"posts/article-be7e84bb7f64c1.md"}'),l={name:"posts/article-be7e84bb7f64c1.md"};function t(c,s,r,o,d,u){return a(),p("div",null,[...s[0]||(s[0]=[e('<h1 id="如何用redis实现朋友圈点赞功能" tabindex="-1">如何用Redis实现朋友圈点赞功能？ <a class="header-anchor" href="#如何用redis实现朋友圈点赞功能" aria-label="Permalink to &quot;如何用Redis实现朋友圈点赞功能？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>首先我们需要分析下朋友圈点赞需要有哪些功能，首先记录某个朋友圈的点赞数量，并且支持点赞数数量的查看，支持点赞和取消点赞操作。并且支持查看哪些人点过赞，并且点赞的顺序是可以看得到的。</p><p><img src="'+i+`" alt="1680416891961-0535f9c7-0f2b-46c6-91a5-27a7759c4246.png"></p><p>那么，基于以上信息，我们可以这样实现：</p><p>在数据结构上，我们可以采用ZSet来实现，KEY就是这个具体的朋友圈的ID，ZSET的value表示点赞用户的ID，score表示点赞时间的时间戳。这样可以方便地按照时间顺序查询点赞信息，并支持对点赞进行去重，</p><ol><li>使用字符串存储每篇朋友圈的ID，作为有序集合的KEY。</li><li>使用zset存储每篇朋友圈的点赞用户信息，其中value为点赞用户的ID，score为点赞时间的时间戳。</li><li>点赞操作：将用户的ID添加到zset中，score为当前时间戳。如果用户已经点过赞，则更新其点赞时间戳。</li><li>取消点赞操作：将用户的ID从有序集合中删除。</li><li>查询点赞信息：使用有序集合的ZREVRANGEBYSCORE命令，按照score（即时间戳）逆序返回zset的value，即为点赞用户的ID。</li></ol><p>以下是代码实现：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import redis.clients.jedis.Jedis;</span></span>
<span class="line"><span>import redis.clients.jedis.Transaction;</span></span>
<span class="line"><span>import redis.clients.jedis.ZParams;</span></span>
<span class="line"><span>/**</span></span>
<span class="line"><span>**/</span></span>
<span class="line"><span>public class RedisLikeDemo {</span></span>
<span class="line"><span>    private static final String LIKE_PREFIX = &quot;like:&quot;;</span></span>
<span class="line"><span>    private static final String USER_PREFIX = &quot;user:&quot;;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  	//点赞</span></span>
<span class="line"><span>    public static void likePost(String postId, String userId, Jedis jedis) {</span></span>
<span class="line"><span>        String key = LIKE_PREFIX + postId;</span></span>
<span class="line"><span>        Long now = System.currentTimeMillis();</span></span>
<span class="line"><span>        jedis.zadd(key, now.doubleValue(), userId);// 将用户ID及当前时间戳加入有序集合</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  	//取消点赞</span></span>
<span class="line"><span>    public static void unlikePost(String postId, String userId, Jedis jedis) {</span></span>
<span class="line"><span>        String key = LIKE_PREFIX + postId;</span></span>
<span class="line"><span>        jedis.zrem(key, userId);// 将用户ID从有序集合中移除</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  	//查看点赞列表</span></span>
<span class="line"><span>    public List&lt;String&gt; getLikes(String postId, Jedis jedis) {</span></span>
<span class="line"><span>        String key = LIKE_PREFIX + postId;</span></span>
<span class="line"><span>        ZParams zParams = new ZParams().desc();</span></span>
<span class="line"><span>        return jedis.zrangeByScoreWithScores(key, &quot;+inf&quot;, &quot;-inf&quot;, 0, -1, zParams)</span></span>
<span class="line"><span>                .stream()</span></span>
<span class="line"><span>                .map(tuple -&gt; {</span></span>
<span class="line"><span>                    String userId = tuple.getElement();</span></span>
<span class="line"><span>                    return userId;</span></span>
<span class="line"><span>                }).collect(Collectors.toList());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在上述代码中，likePost方法用于点赞，unlikePost方法用于取消点赞，getLikes方法用于查询点赞信息。</p>`,10)])])}const g=n(l,[["render",t]]);export{m as __pageData,g as default};
