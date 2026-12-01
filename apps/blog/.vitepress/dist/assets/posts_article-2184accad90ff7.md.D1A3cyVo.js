import{_ as a,o as s,c as e,a7 as p}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"不使用synchronized和Lock如何设计一个线程安全的单例？","description":"","frontmatter":{"title":"不使用synchronized和Lock如何设计一个线程安全的单例？","tags":["场景题"]},"headers":[],"relativePath":"posts/article-2184accad90ff7.md","filePath":"posts/article-2184accad90ff7.md"}'),t={name:"posts/article-2184accad90ff7.md"};function l(i,n,c,o,r,d){return s(),e("div",null,[...n[0]||(n[0]=[p(`<h1 id="不使用synchronized和lock如何设计一个线程安全的单例" tabindex="-1">不使用synchronized和Lock如何设计一个线程安全的单例？ <a class="header-anchor" href="#不使用synchronized和lock如何设计一个线程安全的单例" aria-label="Permalink to &quot;不使用synchronized和Lock如何设计一个线程安全的单例？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>如果不能使用synchronized和lock的话，想要实现单例可以通过饿汉模式、枚举、以及静态内部类的方式实现。</p><p><strong>饿汉</strong>，其实都是通过定义静态的成员变量，以保证instance可以在类初始化的时候被实例化。</p><p><strong>静态内部类</strong>，这种方式和饿汉方式只有细微差别，只是做法上稍微优雅一点。这种方式是Singleton类被装载了，instance不一定被初始化。因为SingletonHolder类没有被主动使用，只有显示通过调用getInstance方法时，才会显示装载SingletonHolder类，从而实例化instance。。。但是，原理和饿汉一样。</p><p><strong>枚举</strong>，其实，如果把枚举类进行反编译，你会发现他也是使用了static final来修饰每一个枚举项。</p><p>其实，上面三种方式，都是依赖静态数据在类初始化的过程中被实例化这一机制的。但是，如果真要较真的话，ClassLoader的loadClass方法在加载类的时候使用了synchronized关键字。也正是因为这样， 除非被重写，这个方法默认在整个装载过程中都是同步的（线程安全的）。</p><p>那么，除了上面这三种，还有一种无锁的实现方式，那就是CAS。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="cas实现线程安全的单例" tabindex="-1">CAS实现线程安全的单例 <a class="header-anchor" href="#cas实现线程安全的单例" aria-label="Permalink to &quot;CAS实现线程安全的单例&quot;">​</a></h2><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Singleton {</span></span>
<span class="line"><span>    private static final AtomicReference&lt;Singleton&gt; INSTANCE = new AtomicReference&lt;Singleton&gt;(); </span></span>
<span class="line"><span></span></span>
<span class="line"><span>    private Singleton() {}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    public static Singleton getInstance() {</span></span>
<span class="line"><span>        for (;;) {</span></span>
<span class="line"><span>            Singleton singleton = INSTANCE.get();</span></span>
<span class="line"><span>            if (null != singleton) {</span></span>
<span class="line"><span>                return singleton;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span></span></span>
<span class="line"><span>            singleton = new Singleton();</span></span>
<span class="line"><span>            if (INSTANCE.compareAndSet(null, singleton)) {</span></span>
<span class="line"><span>                return singleton;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>用CAS的好处在于不需要使用传统的锁机制来保证线程安全。</p><p>但是我们的实现方式中，用了一个for循环一直在进行重试，所以，这种方式有一个比较大的缺点在于，如果忙等待一直执行不成功(一直在死循环中)，会对CPU造成较大的执行开销。</p>`,13)])])}const f=a(t,[["render",l]]);export{g as __pageData,f as default};
