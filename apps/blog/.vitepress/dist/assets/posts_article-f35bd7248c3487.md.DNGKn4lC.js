import{_ as n,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"单例模式的多种写法","description":"","frontmatter":{"title":"单例模式的多种写法","tags":["设计模式"]},"headers":[],"relativePath":"posts/article-f35bd7248c3487.md","filePath":"posts/article-f35bd7248c3487.md"}'),l={name:"posts/article-f35bd7248c3487.md"};function i(t,a,c,o,r,d){return s(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="单例模式的多种写法" tabindex="-1">单例模式的多种写法 <a class="header-anchor" href="#单例模式的多种写法" aria-label="Permalink to &quot;单例模式的多种写法&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>想要实现一个单例，首先就是要考虑把构造函数设置成private的，否则的话就可以随时通过构造函数创建对象了，就不是单例了。</p><p>那把构造函数private之后，就还需要提供一个方法，可以初始化单例对象，并且要保证只能初始化一个单例对象。并且需要考虑线程安全的问题。</p><p>具体到写法上，主要有5种。分别是懒汉、饿汉、静态内部类、双重校验锁以及枚举。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="懒汉" tabindex="-1">懒汉 <a class="header-anchor" href="#懒汉" aria-label="Permalink to &quot;懒汉&quot;">​</a></h2><p>所谓懒汉，就是在需要的时候才会去创建对象。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Singleton {  </span></span>
<span class="line"><span>    private static Singleton instance;  </span></span>
<span class="line"><span>    private Singleton (){}  </span></span>
<span class="line"><span>    public static synchronized Singleton getInstance() {  </span></span>
<span class="line"><span>    if (instance == null) {  </span></span>
<span class="line"><span>        instance = new Singleton();  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>    return instance;  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>}</span></span></code></pre></div><p>好处就是避免提前创建浪费资源，但是缺点也明显，就是第一创建的时候浪费时间。</p><h2 id="饿汉" tabindex="-1">饿汉 <a class="header-anchor" href="#饿汉" aria-label="Permalink to &quot;饿汉&quot;">​</a></h2><p>所谓饿汉，就是在类刚一初始化的时候就立即把单例对象创建出来。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Singleton {  </span></span>
<span class="line"><span>    private static Singleton instance = new Singleton();  </span></span>
<span class="line"><span>    private Singleton (){}  </span></span>
<span class="line"><span>    public static Singleton getInstance() {  </span></span>
<span class="line"><span>    return instance;  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>}</span></span></code></pre></div><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Singleton {  </span></span>
<span class="line"><span>    private Singleton instance = null;  </span></span>
<span class="line"><span>    static {  </span></span>
<span class="line"><span>    instance = new Singleton();  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>    private Singleton (){}  </span></span>
<span class="line"><span>    public static Singleton getInstance() {  </span></span>
<span class="line"><span>    return this.instance;  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上两种都是饿汉模式的具体实现。</p><h2 id="静态内部类" tabindex="-1">静态内部类 <a class="header-anchor" href="#静态内部类" aria-label="Permalink to &quot;静态内部类&quot;">​</a></h2><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Singleton {  </span></span>
<span class="line"><span>    private static class SingletonHolder {  </span></span>
<span class="line"><span>    private static final Singleton INSTANCE = new Singleton();  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>    private Singleton (){}  </span></span>
<span class="line"><span>    public static final Singleton getInstance() {  </span></span>
<span class="line"><span>    return SingletonHolder.INSTANCE;  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>}</span></span></code></pre></div><h2 id="枚举" tabindex="-1">枚举 <a class="header-anchor" href="#枚举" aria-label="Permalink to &quot;枚举&quot;">​</a></h2><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public enum Singleton {  </span></span>
<span class="line"><span>    INSTANCE;  </span></span>
<span class="line"><span>    public void whateverMethod() {  </span></span>
<span class="line"><span>    }  </span></span>
<span class="line"><span>}</span></span></code></pre></div><p><a href="./article-667f197dd9e66e.html">为什么说枚举是实现单例最好的方式？</a></p><h2 id="双重校验锁" tabindex="-1">双重校验锁 <a class="header-anchor" href="#双重校验锁" aria-label="Permalink to &quot;双重校验锁&quot;">​</a></h2><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Singleton {  </span></span>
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
<span class="line"><span>}</span></span></code></pre></div><p><a href="./article-28ecdb379a4014.html">有了synchronized为什么还需要volatile?</a></p><h1 id="扩展知识-1" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识-1" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="cas实现单例" tabindex="-1">CAS实现单例 <a class="header-anchor" href="#cas实现单例" aria-label="Permalink to &quot;CAS实现单例&quot;">​</a></h2><p><a href="./article-2184accad90ff7.html">不使用synchronized和Lock如何设计一个线程安全的单例？</a></p><h2 id="如何破坏单例" tabindex="-1">如何破坏单例 <a class="header-anchor" href="#如何破坏单例" aria-label="Permalink to &quot;如何破坏单例&quot;">​</a></h2><p><a href="./article-ae80c00a74ef86.html">如何破坏单例模式？</a></p>`,28)])])}const g=n(l,[["render",i]]);export{u as __pageData,g as default};
