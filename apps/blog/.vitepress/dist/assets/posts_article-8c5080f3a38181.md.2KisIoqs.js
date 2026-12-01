import{_ as s,o as n,c as p,a7 as l}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"什么是最大努力通知？","description":"","frontmatter":{"title":"什么是最大努力通知？","tags":["分布式"]},"headers":[],"relativePath":"posts/article-8c5080f3a38181.md","filePath":"posts/article-8c5080f3a38181.md"}'),e={name:"posts/article-8c5080f3a38181.md"};function i(t,a,c,r,o,d){return n(),p("div",null,[...a[0]||(a[0]=[l(`<h1 id="什么是最大努力通知" tabindex="-1">什么是最大努力通知？ <a class="header-anchor" href="#什么是最大努力通知" aria-label="Permalink to &quot;什么是最大努力通知？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>所谓最大努力通知，换句话说就是并不保证100%通知到。这种分布式事务的方案，通常也是借助异步消息进行通知的。</p><p>发送者将消息发送给消息队列，接收者从消息队列中消费消息。在这个过程中，如果出现了网络通信故障或者消息队列发生了故障，就有可能导致消息传递失败，即消息被丢失。因此，最大努力通知无法保证每个接收者都能成功接收到消息，但是可以尽最大努力去通知。</p><p>下面是一个简单的例子来说明最大努力通知的过程。假设有一个在线商城系统，顾客可以下订单购买商品。当顾客成功下单后，通知顾客订单已经确认。这个通知就可以采用最大努力通知的方式。</p><ul><li>顾客下单后，商城订单系统会生成订单并记录订单信息。</li><li>商城订单系统通过最大努力通知机制，将订单确认通知发送给用户通知服务。</li><li>用户通知服务把下单消息通过电子邮件发送给用户。</li><li>商城系统不会等待顾客的确认，而是将通知放入消息队列中，并尽力发送通知。</li><li>如果通知发送成功，那就很好，顾客会尽快收到订单确认邮件。但如果由于网络问题、电子邮件服务器问题或其他原因导致通知发送失败，商城系统可能会做一些尝试，尽可能的通知，重试多次后还是不成功，则不再发送</li></ul><div class="language-puml vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">puml</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@startuml</span></span>
<span class="line"><span></span></span>
<span class="line"><span>autonumber</span></span>
<span class="line"><span></span></span>
<span class="line"><span>actor &quot;用户&quot; as User</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>User -&gt; 商城系统: 下单</span></span>
<span class="line"><span></span></span>
<span class="line"><span>商城系统 -&gt; 订单系统: 创建订单</span></span>
<span class="line"><span></span></span>
<span class="line"><span>订单系统 --&gt; 消息中间件: 下单成功消息</span></span>
<span class="line"><span></span></span>
<span class="line"><span>alt 消息发送成功</span></span>
<span class="line"><span></span></span>
<span class="line"><span>消息中间件 --&gt; 用户通知服务: 下单成功消息</span></span>
<span class="line"><span></span></span>
<span class="line"><span>else 消息发送失败</span></span>
<span class="line"><span></span></span>
<span class="line"><span>订单系统 --&gt; 消息中间件: 重试3次</span></span>
<span class="line"><span></span></span>
<span class="line"><span>end</span></span>
<span class="line"><span></span></span>
<span class="line"><span>用户通知服务 -&gt; User: 邮件通知</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>@enduml</span></span></code></pre></div><p>需要注意的是，在最大努力通知的过程中，可能会出现消息重复发送的情况，也可能会出现消息丢失的情况。因此，在设计最大努力通知系统时，需要根据实际业务需求和风险承受能力来确定最大努力通知的策略和重试次数，以及对消息进行去重等处理。</p><p>最大努力通知这种事务实现方案，一般用在消息通知这种场景中，因为这种场景中如果存在一些不一致影响也不大。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h3 id="最大努力通知和本地消息表区别" tabindex="-1">最大努力通知和本地消息表区别？ <a class="header-anchor" href="#最大努力通知和本地消息表区别" aria-label="Permalink to &quot;最大努力通知和本地消息表区别？&quot;">​</a></h3><p>本地消息表相对于最大努力通知而言，引入了本地消息表，通过本地事务来保证消息可以发送成功。相对来说，具有更强的可靠性，可以在一定程度上保证消息的传递不丢失。但是，本地消息表也会带来额外的存储开销和网络通信成本。</p><p>而最大努力通知这种方案比较简单，但是可能存在丢消息的情况。其实，一般业务中，也会通过对账来解决的，并不会完全放任消息丢失，只不过对账的机制会有一定的延时，并且可能需要人工介入。</p>`,13)])])}const _=s(e,[["render",i]]);export{u as __pageData,_ as default};
