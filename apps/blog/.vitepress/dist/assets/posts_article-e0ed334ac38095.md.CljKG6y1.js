import{_ as a,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"什么是责任链模式，有哪些应用？","description":"","frontmatter":{"title":"什么是责任链模式，有哪些应用？","tags":["设计模式"]},"headers":[],"relativePath":"posts/article-e0ed334ac38095.md","filePath":"posts/article-e0ed334ac38095.md"}'),l={name:"posts/article-e0ed334ac38095.md"};function i(r,n,c,t,d,o){return s(),p("div",null,[...n[0]||(n[0]=[e(`<h1 id="什么是责任链模式-有哪些应用" tabindex="-1">什么是责任链模式，有哪些应用？ <a class="header-anchor" href="#什么是责任链模式-有哪些应用" aria-label="Permalink to &quot;什么是责任链模式，有哪些应用？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p><strong>责任链模式的目的是避免请求发送者与多个接收者之间的耦合关系，将这些接收者组成一条链，并沿着这条链传递请求，直到有一个接收者处理它为止。</strong></p><p>在责任链模式中，通常将处理请求的对象称为处理器或者链的节点，每个节点都包含了处理该请求的逻辑以及指向下一个节点的引用。当请求到达一个节点时，如果该节点无法处理该请求，它会将请求转发给下一个节点，直到有一个节点处理该请求或者整个链都无法处理该请求。</p><p>责任链模式在实际开发中有很多应用场景，比如：</p><ol><li><p>过滤器链：在Web开发中，可以通过责任链模式来实现过滤器链，例如Spring框架中的FilterChain就是一条责任链，每个过滤器都有机会对请求进行处理，直到最后一个过滤器处理完毕。</p></li><li><p>日志记录器：在日志系统中，可以使用责任链模式来将日志记录器组成一条链，从而实现多种日志记录方式的灵活组合。</p></li><li><p>异常处理器：在应用程序中，可以使用责任链模式来实现异常处理器的链式调用，从而灵活地处理各种异常情况。</p></li><li><p>授权认证：在系统中，可以使用责任链模式来实现授权认证的链式调用，从而灵活地控制不同用户对系统的访问权限。</p></li></ol><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="示例" tabindex="-1">示例 <a class="header-anchor" href="#示例" aria-label="Permalink to &quot;示例&quot;">​</a></h2><p>下面以一个订单处理的场景为例，介绍如何使用责任链模式：</p><p>假设我们有一个在线商店，当用户下单时，订单需要经过以下几个步骤：</p><ol><li>检查订单信息是否完整</li><li>检查商品库存是否充足</li><li>检查用户余额是否充足</li><li>确认订单，更新商品库存和用户余额</li></ol><p>我们可以将每个步骤封装成一个处理者，然后使用责任链模式将它们连接起来，形成一个处理链。</p><p>首先定义一个处理者接口 OrderHandler：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public interface OrderHandler {</span></span>
<span class="line"><span>    void handle(Order order);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>然后实现每个步骤对应的Handler：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class CheckOrderHandler implements OrderHandler {</span></span>
<span class="line"><span>    private OrderHandler next;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public CheckOrderHandler(OrderHandler next) {</span></span>
<span class="line"><span>        this.next = next;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void handle(Order order) {</span></span>
<span class="line"><span>        // 检查订单信息是否完整</span></span>
<span class="line"><span>        if (order.isInfoComplete()) {</span></span>
<span class="line"><span>            // 如果订单信息完整，则将请求传递给下一个处理者</span></span>
<span class="line"><span>            next.handle(order);</span></span>
<span class="line"><span>        } else {</span></span>
<span class="line"><span>            // 如果订单信息不完整，则直接返回错误信息</span></span>
<span class="line"><span>            throw new RuntimeException(&quot;订单信息不完整&quot;);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class CheckStockHandler implements OrderHandler {</span></span>
<span class="line"><span>    private OrderHandler next;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public CheckStockHandler(OrderHandler next) {</span></span>
<span class="line"><span>        this.next = next;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void handle(Order order) {</span></span>
<span class="line"><span>        // 检查商品库存是否充足</span></span>
<span class="line"><span>        if (order.getStock() &gt;= order.getQuantity()) {</span></span>
<span class="line"><span>            // 如果库存充足，则将请求传递给下一个处理者</span></span>
<span class="line"><span>            next.handle(order);</span></span>
<span class="line"><span>        } else {</span></span>
<span class="line"><span>            // 如果库存不足，则直接返回错误信息</span></span>
<span class="line"><span>            throw new RuntimeException(&quot;商品库存不足&quot;);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class CheckBalanceHandler implements OrderHandler {</span></span>
<span class="line"><span>    private OrderHandler next;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public CheckBalanceHandler(OrderHandler next) {</span></span>
<span class="line"><span>        this.next = next;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void handle(Order order) {</span></span>
<span class="line"><span>        // 检查用户余额是否充足</span></span>
<span class="line"><span>        if (order.getBalance() &gt;= order.getAmount()) {</span></span>
<span class="line"><span>            // 如果余额充足，则将请求传递给下一个处理者</span></span>
<span class="line"><span>            next.handle(order);</span></span>
<span class="line"><span>        } else {</span></span>
<span class="line"><span>            // 如果余额不足，则直接返回错误信息</span></span>
<span class="line"><span>            throw new RuntimeException(&quot;用户余额不足&quot;);</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class ConfirmOrderHandler implements OrderHandler {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void handle(Order order) {</span></span>
<span class="line"><span>        // 确认订单，更新商品库存和用户余额</span></span>
<span class="line"><span>        order.confirm();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>其中每个处理者都有一个指向下一个处理者的引用，处理者之间通过调用下一个处理者的 handle 方法将请求传递下去。如果某个处理者无法处理请求，则直接返回错误信息。</p><p>最后，再将这些Handler串联起来按顺序执行即可。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>// 客户端代码示例</span></span>
<span class="line"><span>CheckOrderHandler checkOrderHandler = new CheckOrderHandler();</span></span>
<span class="line"><span>CheckStockHandler checkStockHandler = new CheckStockHandler();</span></span>
<span class="line"><span>CheckBalanceHandler checkBalanceHandler = new CheckBalanceHandler();</span></span>
<span class="line"><span>ConfirmOrderHandler confirmOrderHandler = new ConfirmOrderHandler();</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 将处理器按照一定顺序组成责任链</span></span>
<span class="line"><span>checkOrderHandler.setNext(checkStockHandler);</span></span>
<span class="line"><span>checkStockHandler.setNext(checkBalanceHandler);</span></span>
<span class="line"><span>checkBalanceHandler.setNext(confirmOrderHandler);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>// 处理订单</span></span>
<span class="line"><span>Order order = new Order();</span></span>
<span class="line"><span>checkOrderHandler.handle(order);</span></span></code></pre></div>`,19)])])}const k=a(l,[["render",i]]);export{u as __pageData,k as default};
