import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const h=JSON.parse('{"title":"为什么说枚举是实现单例最好的方式？","description":"","frontmatter":{"title":"为什么说枚举是实现单例最好的方式？","tags":["设计模式"]},"headers":[],"relativePath":"posts/article-667f197dd9e66e.md","filePath":"posts/article-667f197dd9e66e.md"}'),l={name:"posts/article-667f197dd9e66e.md"};function i(t,a,c,o,d,r){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="为什么说枚举是实现单例最好的方式" tabindex="-1">为什么说枚举是实现单例最好的方式？ <a class="header-anchor" href="#为什么说枚举是实现单例最好的方式" aria-label="Permalink to &quot;为什么说枚举是实现单例最好的方式？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>《Effective Java》一书中，明确表达过一种观点：</p><blockquote><p>使用枚举实现单例的方法虽然还没有广泛采用，但是单元素的枚举类型已经成为实现Singleton的最佳方法。</p></blockquote><p>究其原因，主要有以下三个好处：</p><p>1、枚举实现的单例写法简单</p><p>2、枚举实现的单例天然是线程安全的</p><p>3、枚举实现的单例可避免被反序列化破坏</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="枚举单例写法简单" tabindex="-1">枚举单例写法简单 <a class="header-anchor" href="#枚举单例写法简单" aria-label="Permalink to &quot;枚举单例写法简单&quot;">​</a></h2><p>如果你看过《<a href="./article-f35bd7248c3487.html">单例模式的多种写法</a>》中的实现单例的所有方式的代码，那就会发现，各种方式实现单例的代码都比较复杂。主要原因是在考虑线程安全问题。</p><p>我们简单对比下“双重校验锁”方式和枚举方式实现单例的代码。</p><p>“双重校验锁”实现单例：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Singleton {  </span></span>
<span class="line"><span>    private volatile static Singleton singleton;  </span></span>
<span class="line"><span>    private Singleton (){}  </span></span>
<span class="line"><span>    public static Singleton getSingleton() {  </span></span>
<span class="line"><span>    if (singleton == null) {  </span></span>
<span class="line"><span>        synchronized (Singleton.class) {  </span></span>
<span class="line"><span>        if (singleton == null) {  </span></span>
<span class="line"><span>            singleton = new Singleton();  </span></span>
<span class="line"><span>        }  </span></span>
<span class="line"><span>        }  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>    return singleton;  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>}</span></span></code></pre></div><p>枚举实现单例：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public enum Singleton {  </span></span>
<span class="line"><span>    INSTANCE;  </span></span>
<span class="line"><span>    public void whateverMethod() {  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>}</span></span></code></pre></div><p>相比之下，你就会发现，枚举实现单例的代码会精简很多。</p><p>上面的双重锁校验的代码之所以很臃肿，是因为大部分代码都是在保证线程安全。为了在保证线程安全和锁粒度之间做权衡，代码难免会写的复杂些。但是，这段代码还是有问题的，因为他无法解决反序列化会破坏单例的问题。</p><h2 id="枚举可解决线程安全问题" tabindex="-1">枚举可解决线程安全问题 <a class="header-anchor" href="#枚举可解决线程安全问题" aria-label="Permalink to &quot;枚举可解决线程安全问题&quot;">​</a></h2><p>上面提到过。使用非枚举的方式实现单例，都要自己来保证线程安全，所以，这就导致其他方法必然是比较臃肿的。那么，为什么使用枚举就不需要解决线程安全问题呢？</p><p>其实，并不是使用枚举就不需要保证线程安全，只不过线程安全的保证不需要我们关心而已。也就是说，其实在“底层”还是做了线程安全方面的保证的。</p><p>那么，“底层”到底指的是什么？</p><p>这就要说到关于枚举的实现了：</p><p>定义枚举时使用enum和class一样，是Java中的一个关键字。就像class对应用一个Class类一样，enum也对应有一个Enum类。</p><p>通过将定义好的枚举反编译，我们就能发现，其实枚举在经过<code>javac</code>的编译之后，会被转换成形如<code>public final class T extends Enum</code>的定义。</p><p>而且，枚举中的各个枚举项同时通过<code>static</code>来定义的。如：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public enum T {</span></span>
<span class="line"><span>    SPRING,SUMMER,AUTUMN,WINTER;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>反编译后代码为：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public final class T extends Enum</span></span>
<span class="line"><span>{</span></span>
<span class="line"><span>    //省略部分内容</span></span>
<span class="line"><span>    public static final T SPRING;</span></span>
<span class="line"><span>    public static final T SUMMER;</span></span>
<span class="line"><span>    public static final T AUTUMN;</span></span>
<span class="line"><span>    public static final T WINTER;</span></span>
<span class="line"><span>    private static final T ENUM$VALUES[];</span></span>
<span class="line"><span>    static</span></span>
<span class="line"><span>    {</span></span>
<span class="line"><span>        SPRING = new T(&quot;SPRING&quot;, 0);</span></span>
<span class="line"><span>        SUMMER = new T(&quot;SUMMER&quot;, 1);</span></span>
<span class="line"><span>        AUTUMN = new T(&quot;AUTUMN&quot;, 2);</span></span>
<span class="line"><span>        WINTER = new T(&quot;WINTER&quot;, 3);</span></span>
<span class="line"><span>        ENUM$VALUES = (new T[] {</span></span>
<span class="line"><span>            SPRING, SUMMER, AUTUMN, WINTER</span></span>
<span class="line"><span>        });</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>了解JVM的类加载机制的朋友应该对这部分比较清楚。<code>static</code>类型的属性会在类被加载过程中被初始化，当一个Java类第一次被真正使用到的时候静态资源被初始化、Java类的加载和初始化过程都是线程安全的（因为虚拟机在加载枚举的类的时候，会使用ClassLoader的loadClass方法，而这个方法使用同步代码块保证了线程安全）。所以，创建一个enum类型是线程安全的。</p><p>也就是说，我们定义的一个枚举，在第一次被真正用到的时候，会被虚拟机加载并初始化，而这个初始化过程是线程安全的。而我们知道，解决单例的并发问题，主要解决的就是初始化过程中的线程安全问题。</p><p>所以，由于枚举的以上特性，枚举实现的单例是天生线程安全的。</p><h2 id="枚举可解决反序列化会破坏单例的问题" tabindex="-1">枚举可解决反序列化会破坏单例的问题 <a class="header-anchor" href="#枚举可解决反序列化会破坏单例的问题" aria-label="Permalink to &quot;枚举可解决反序列化会破坏单例的问题&quot;">​</a></h2><p>**对于普通的单例对象来说，反序列化过程中会通过Java 的 Unsafe 机制来创建对象的。**这意味着即使类的构造函数是私有的，反序列化仍然可以创建该类的实例，因为它不依赖于常规的构造过程。</p><p><a href="./article-ae80c00a74ef86.html#WKH7c">如何破坏单例模式？</a></p><p>但是，枚举的反序列化并不是通过Unsafe，也不是通过反射实现的。所以，也就不会发生由于反序列化导致的单例破坏问题。</p>`,36)])])}const b=s(l,[["render",i]]);export{h as __pageData,b as default};
