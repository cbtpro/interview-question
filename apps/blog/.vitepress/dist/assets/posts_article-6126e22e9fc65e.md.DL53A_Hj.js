import{_ as a,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const q=JSON.parse('{"title":"如何设计一个购物车功能？","description":"","frontmatter":{"title":"如何设计一个购物车功能？","tags":["场景题"]},"headers":[],"relativePath":"posts/article-6126e22e9fc65e.md","filePath":"posts/article-6126e22e9fc65e.md"}'),t={name:"posts/article-6126e22e9fc65e.md"};function l(i,s,o,c,r,u){return n(),p("div",null,[...s[0]||(s[0]=[e(`<h1 id="如何设计一个购物车功能" tabindex="-1">如何设计一个购物车功能？ <a class="header-anchor" href="#如何设计一个购物车功能" aria-label="Permalink to &quot;如何设计一个购物车功能？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>购物车系统的主要功能，是在用户选购商品之后，下单之前，先把用户的意向商品、数量等信息保存下来，方便用户进行统一的支付。</p><p>对于购物车的操作主要就是加入购物车、查看购物车以及通过购物车下单等 。</p><p>一般，我们在存储的时候，并不需要把商品的所有信息都保存下来，只需要保存一个SKUID就行了，然后再加上数量、时间等字段即可。</p><p>至于商品的库存、价格、介绍等信息，只需要在渲染购物车的时候实时反查和计算就行了。</p><h2 id="未登录用户购物车" tabindex="-1">未登录用户购物车 <a class="header-anchor" href="#未登录用户购物车" aria-label="Permalink to &quot;未登录用户购物车&quot;">​</a></h2><p>对于电商平台来说，用户一般有登录和未登录两种状态，一般购物车功能需要同时支持已登录用户的加购和未登录用户的加购。</p><p>而已登录和未登录的用户的购物车数据的存储其实是不同的。</p><p>对于未登录的用户，其实他的购物车的信息没必要存储在后端，只需要在客户端做临时缓存就行了。客户端存储可以选择Cookie 和 LocalStorage等技术。</p><p>在存储时，只需要设计一个JSON格式就可以了，因为用户没登录，所以也就不需要标识数据属于谁，那么只需要如下存储即可：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>{</span></span>
<span class="line"><span>    &quot;cart&quot;: [</span></span>
<span class="line"><span>        {</span></span>
<span class="line"><span>            &quot;SKUID&quot;: 10086,</span></span>
<span class="line"><span>            &quot;timestamp&quot;: 1666513990,</span></span>
<span class="line"><span>            &quot;count&quot;: 2</span></span>
<span class="line"><span>        },</span></span>
<span class="line"><span>        {</span></span>
<span class="line"><span>            &quot;SKUID&quot;: 10010,</span></span>
<span class="line"><span>            &quot;timestamp&quot;: 1666513990,</span></span>
<span class="line"><span>            &quot;count&quot;: 10</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    ]</span></span>
<span class="line"><span>}</span></span></code></pre></div><h2 id="已登录用户的购物车" tabindex="-1">已登录用户的购物车 <a class="header-anchor" href="#已登录用户的购物车" aria-label="Permalink to &quot;已登录用户的购物车&quot;">​</a></h2><p>对于已经登录的用户的购物车，我们就不能存储在客户端了，因为客户端的数据可能会超时、一旦换了设备也就没有了。我们需要用持久化存储，那么就可以使用数据库和Redis缓存。</p><p>如果是使用数据库，那么就直接建表存储就行了，表中主要需要包含user_id、sku_id、count、time_stamp等几个业务字段就可以了。这样每一个加过购物车的用户都有一条记录。</p><p>如果使用Redis来保存的话，其实也简单，只需要在上面的未登录用户的购物车的基础上增加一个user_id作为key就行了：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>{</span></span>
<span class="line"><span>    &quot;KEY&quot;: 12343123,</span></span>
<span class="line"><span>    &quot;VALUE&quot;: [</span></span>
<span class="line"><span>         {</span></span>
<span class="line"><span>            &quot;SKUID&quot;: 10086,</span></span>
<span class="line"><span>            &quot;timestamp&quot;: 1666513990,</span></span>
<span class="line"><span>            &quot;count&quot;: 2</span></span>
<span class="line"><span>        },</span></span>
<span class="line"><span>        {</span></span>
<span class="line"><span>            &quot;SKUID&quot;: 10010,</span></span>
<span class="line"><span>            &quot;timestamp&quot;: 1666513990,</span></span>
<span class="line"><span>            &quot;count&quot;: 10</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    ]</span></span>
<span class="line"><span>}</span></span></code></pre></div><hr><p><strong>使用Redis和数据库存储各有好处：</strong></p><ol><li><strong>Redis</strong> 性能要比 MySQL 高，<strong>响应时间更短，可以支撑更多的并发请求</strong></li><li><strong>MySQL 的数据可靠性是要好于 Redis 的</strong> ，因为 Redis 是异步刷盘，如果出现服务器掉电等异常情况，Redis 是有可能会丢数据的。</li><li><strong>MySQL 的另一个优势是，它支持丰富的查询方式和事务机制</strong></li></ol>`,20)])])}const h=a(t,[["render",l]]);export{q as __pageData,h as default};
