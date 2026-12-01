import{_ as n,o as a,c as i,a7 as p}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"在Spring中如何使用SpringEvent做事件驱动","description":"","frontmatter":{"title":"在Spring中如何使用SpringEvent做事件驱动","tags":["Spring"]},"headers":[],"relativePath":"posts/article-ffd81a7f5190d5.md","filePath":"posts/article-ffd81a7f5190d5.md"}'),e={name:"posts/article-ffd81a7f5190d5.md"};function l(t,s,h,r,k,c){return a(),i("div",null,[...s[0]||(s[0]=[p(`<h1 id="在spring中如何使用spring-event做事件驱动" tabindex="-1">在Spring中如何使用Spring Event做事件驱动 <a class="header-anchor" href="#在spring中如何使用spring-event做事件驱动" aria-label="Permalink to &quot;在Spring中如何使用Spring Event做事件驱动&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>Spring Event是Spring框架中的一种事件机制，它允许不同组件之间通过事件的方式进行通信。Spring框架中的事件机制建立在观察者模式的基础上，允许应用程序中的组件注册监听器来监听特定类型的事件，并在事件发生时执行相应的操作。</p><p>Spring Event的使用需要定义以下三个内容：</p><ol><li>事件（Event）：事件是一个普通的Java对象，用于封装关于事件发生的信息。通常，事件类会包含一些数据字段，以便监听器能够获取事件的相关信息。</li><li>事件发布者（Event Publisher）：事件发布者是负责触发事件并通知所有注册的监听器的组件。</li><li>事件监听器（Event Listener）：事件监听器是负责响应特定类型事件的组件。它们实现了一个接口或者使用注解来标识自己是一个事件监听器，并定义了在事件发生时需要执行的逻辑。</li></ol><h3 id="实现一个spring-event" tabindex="-1">实现一个Spring Event <a class="header-anchor" href="#实现一个spring-event" aria-label="Permalink to &quot;实现一个Spring Event&quot;">​</a></h3><p>假设我们在用户注册成功之后，需要发送一条欢迎短信，那么就可以通过事件来实现。</p><p>首先定义一个Event，需要继承ApplicationEvent类。</p><div class="language-c vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">c</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class RegisterSuccessEvent extends ApplicationEvent {</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">RegisterSuccessEvent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(RegisterInfo registerInfo) {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">        super</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(registerInfo);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>在他的构造方法中，可以定义一个具体的事件内容。</p><p>然后再定义一个事件的监听者：</p><div class="language-c vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">c</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">/**</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"> * 案件中心内部事件监听器</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"> *</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"> */</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">@Component</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class RegisterEventListener {</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    @</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">EventListener</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(RegisterSuccessEvent.class)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">void</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> onApplicationEvent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(RegisterSuccessEvent event) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        RegisterInfo registerInfo </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (RegisterInfo) event.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getSource</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">        //执行发送欢迎短信的逻辑</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>以上这个监听器，在监听到一个RegisterSuccessEvent事件被发出来之后，会调用onApplicationEvent方法，我们就可以在这个方法中实现我们的发送欢迎短信的业务逻辑。</p><p>有了监听者，那么发送者也需要定义：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>@Service</span></span>
<span class="line"><span>public class RegisterService{</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  @Autowired</span></span>
<span class="line"><span>  protected ApplicationContext applicationContext;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>	public RegisterResponse register(RegisterInfo registerInfo){</span></span>
<span class="line"><span></span></span>
<span class="line"><span>		//用户注册核心代码</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  	//发送一个注册完成的事件</span></span>
<span class="line"><span>    applicationContext.publishEvent(new RegisterSuccessEvent(registerInfo));</span></span>
<span class="line"><span></span></span>
<span class="line"><span>  }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>�</p><p>在我们的RegisterService中，我们在用户注册成功之后，调用applicationContext.publishEvent即可把我们的注册成功事件广播出去了。</p><p>但是需要注意的是，默认情况下，Spring Event的调用时同步调用的。如果想要实现异步调用，也是支持的，最简单的方式就是借助@Async 注解：</p><p>修改监听器，增加@Async 注解：</p><div class="language-c vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">c</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">/**</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"> * 案件中心内部事件监听器</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"> *</span></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;"> */</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">@Component</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class RegisterEventListener {</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    @</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">EventListener</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(RegisterSuccessEvent.class)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    @Async</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">void</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> onApplicationEvent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(RegisterSuccessEvent event) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        RegisterInfo registerInfo </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (RegisterInfo) event.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getSource</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">();</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">        //执行发送欢迎短信的逻辑</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>并且需要开启对异步的支持，需要在Application.java中增加@EnableAsync</p><p>�</p><p>但是，一般来说我不建议大家直接用@Async，最好是自定义线程池来实现异步：</p><p><a href="./article-0e856b17eee69f.html">为什么不建议直接使用Spring的@Async</a></p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="spring-event带来的好处是什么" tabindex="-1">Spring Event带来的好处是什么 <a class="header-anchor" href="#spring-event带来的好处是什么" aria-label="Permalink to &quot;Spring Event带来的好处是什么&quot;">​</a></h2><ol><li><p>代码解耦：通过使用事件机制，组件之间不需要直接互相依赖，从而减少了代码之间的耦合度。这使得代码更易于维护和扩展。</p></li><li><p>职责清晰：事件机制有助于将应用程序拆分为更小的模块，每个模块只关心要做的事儿，和关心自己需要监听的事件就行了。</p></li><li><p>异步处理：Spring Event机制支持异步事件处理，这意味着可以将事件的处理分发到不同的线程，提高了系统的响应性。</p></li><li><p>一对多：Spring Event是观察者模式的一种实现，他的一个事件可以有多个监听者，所以当我们有多个模块之间需要通信时，可以直接发一个事件出去，让监听者各自监听即可。</p></li></ol>`,27)])])}const d=n(e,[["render",l]]);export{g as __pageData,d as default};
