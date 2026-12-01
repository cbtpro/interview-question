import{_ as a,o as n,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const _=JSON.parse('{"title":"如何实现_查找附近的人_功能？","description":"","frontmatter":{"title":"如何实现_查找附近的人_功能？","tags":["场景题"]},"headers":[],"relativePath":"posts/article-c3110579506a4e.md","filePath":"posts/article-c3110579506a4e.md"}'),i={name:"posts/article-c3110579506a4e.md"};function t(l,s,o,c,d,r){return n(),e("div",null,[...s[0]||(s[0]=[p(`<h1 id="如何实现-查找附近的人-功能" tabindex="-1">如何实现&quot;查找附近的人&quot;功能？ <a class="header-anchor" href="#如何实现-查找附近的人-功能" aria-label="Permalink to &quot;如何实现&quot;查找附近的人&quot;功能？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>实现&quot;查找附近的人&quot;功能，可以利用Redis的Geospatial数据类型，结合用户经纬度信息进行存储和查询。</p><p>什么是GEO，有什么用？</p><p>使用Redis的GEOADD命令将用户经纬度信息存储在一个指定的键值中，然后再使用Redis的GEORADIUS命令可以查询指定经纬度附近一定范围内的用户信息就能简单实现这个功能了。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>GEOADD user_location 121.57465 25.04100 user1</span></span>
<span class="line"><span></span></span>
<span class="line"><span>GEORADIUS user_location 121.57465 25.04100 1000 km</span></span></code></pre></div><p>以上就是查询中国台湾附近1000km的人的两行命令。</p><p>代码实现：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import redis.clients.jedis.GeoRadiusResponse;</span></span>
<span class="line"><span>import redis.clients.jedis.Jedis;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>import java.util.List;</span></span>
<span class="line"><span>import java.util.stream.Collectors;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class RedisGeoDemo {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private static final String USER_LOCATION_KEY = &quot;user_location&quot;;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 存储用户经纬度信息</span></span>
<span class="line"><span>    public static void saveUserLocation(String userId, double longitude, double latitude, Jedis jedis) {</span></span>
<span class="line"><span>        jedis.geoadd(USER_LOCATION_KEY, longitude, latitude, userId);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    // 查询附近的人</span></span>
<span class="line"><span>    public static List&lt;String&gt; getNearbyUsers(double longitude, double latitude, double radius, Jedis jedis) {</span></span>
<span class="line"><span>        List&lt;GeoRadiusResponse&gt; responses = jedis.georadius(USER_LOCATION_KEY, longitude, latitude, radius, &quot;km&quot;);</span></span>
<span class="line"><span>        return responses.stream().map(GeoRadiusResponse::getMemberByString).collect(Collectors.toList());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div>`,9)])])}const g=a(i,[["render",t]]);export{_ as __pageData,g as default};
