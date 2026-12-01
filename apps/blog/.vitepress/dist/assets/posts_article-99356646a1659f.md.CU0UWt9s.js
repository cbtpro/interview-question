import{_ as a,o as n,c as p,a7 as i}from"./chunks/framework.CawFhvtN.js";const o=JSON.parse('{"title":"什么是状态模式，有哪些应用？","description":"","frontmatter":{"title":"什么是状态模式，有哪些应用？","tags":["设计模式"]},"headers":[],"relativePath":"posts/article-99356646a1659f.md","filePath":"posts/article-99356646a1659f.md"}'),e={name:"posts/article-99356646a1659f.md"};function l(t,s,r,h,c,d){return n(),p("div",null,[...s[0]||(s[0]=[i(`<h1 id="什么是状态模式-有哪些应用" tabindex="-1">什么是状态模式，有哪些应用？ <a class="header-anchor" href="#什么是状态模式-有哪些应用" aria-label="Permalink to &quot;什么是状态模式，有哪些应用？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>**状态模式允许一个对象在其内部状态发生改变时改变它的行为，使其看起来像是修改了其类。**它通过将对象的行为包装在不同状态对象中，实现了在运行时更改对象的状态，从而影响其行为。</p><p>状态模式也有很多实际的应用场景，如：</p><ol><li>订单状态管理：订单状态有很多种，如未付款、已付款、已发货、已签收等。不同状态下，订单的行为也不同。</li><li>游戏角色状态：游戏角色的状态有很多种，如待机、行走、攻击、受伤等。不同状态下，角色的行为也不同。</li><li>音视频播放器：音视频播放器的状态有很多种，如播放、暂停、停止、快进、快退等。不同状态下，播放器的行为也不同。</li></ol><p>在实际应用中，状态模式通常需要和其他设计模式结合使用，例如工厂模式、单例模式、策略模式等，以实现更灵活和高效的代码设计。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="示例" tabindex="-1">示例 <a class="header-anchor" href="#示例" aria-label="Permalink to &quot;示例&quot;">​</a></h2><p>假设我们正在为一个订单系统，需要管理他的状态，比如它包含了已创建、已支付、已发货、已完成、已取消等状态。</p><p>首先定义一个状态接口</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public interface OrderState {</span></span>
<span class="line"><span>    void next(Order order);</span></span>
<span class="line"><span>    void previous(Order order);</span></span>
<span class="line"><span>    void printStatus();</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>然后定义具体的状态类，为每个具体状态实现上述接口。这里以两个状态为例：已创建和已支付。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class CreatedState implements OrderState {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void next(Order order) {</span></span>
<span class="line"><span>        order.setState(new PaidState());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void previous(Order order) {</span></span>
<span class="line"><span>        System.out.println(&quot;The order is in its root state.&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void printStatus() {</span></span>
<span class="line"><span>        System.out.println(&quot;Order created.&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class PaidState implements OrderState {</span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void next(Order order) {</span></span>
<span class="line"><span>        order.setState(new ShippedState());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void previous(Order order) {</span></span>
<span class="line"><span>        order.setState(new CreatedState());</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    @Override</span></span>
<span class="line"><span>    public void printStatus() {</span></span>
<span class="line"><span>        System.out.println(&quot;Order paid.&quot;);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>最后定义一个Order类，持有一个状态对象的引用，通过该状态对象的方法实现状态的切换。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Order {</span></span>
<span class="line"><span>    private OrderState state;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public Order() {</span></span>
<span class="line"><span>        // 订单初始化状态为已创建</span></span>
<span class="line"><span>        this.state = new CreatedState();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void setState(OrderState state) {</span></span>
<span class="line"><span>        this.state = state;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public OrderState getState() {</span></span>
<span class="line"><span>        return this.state;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void nextStep() {</span></span>
<span class="line"><span>        state.next(this);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void previousStep() {</span></span>
<span class="line"><span>        state.previous(this);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public void printStatus() {</span></span>
<span class="line"><span>        state.printStatus();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>使用示例如下：</p><div class="language-java vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">java</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">public</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> class</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> StatePatternDemo</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    public</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> static</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> void</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> main</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">String</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">[] </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">args</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        Order order </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Order</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        order.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">printStatus</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();  </span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        order.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">nextStep</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        order.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">printStatus</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();  </span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        order.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">nextStep</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        order.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">printStatus</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();  </span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>在这个例子中，Order对象根据其内部状态的改变（通过调用nextStep或previousStep方法）表现出了不同的行为。这就是状态模式的精髓：它将对象在不同状态下的行为封装到不同的状态对象中，使得状态的转换逻辑清晰，且易于扩展。</p>`,18)])])}const u=a(e,[["render",l]]);export{o as __pageData,u as default};
