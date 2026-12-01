import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const b=JSON.parse('{"title":"什么是类型擦除？","description":"","frontmatter":{"title":"什么是类型擦除？","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-0e6266922db4b8.md","filePath":"posts/article-0e6266922db4b8.md"}'),l={name:"posts/article-0e6266922db4b8.md"};function t(i,a,o,c,r,d){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="什么是类型擦除" tabindex="-1">什么是类型擦除？ <a class="header-anchor" href="#什么是类型擦除" aria-label="Permalink to &quot;什么是类型擦除？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>类型擦除是Java在处理泛型的一种方式，如Java的编译器在编译以下代码时：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Foo&lt;T&gt; {</span></span>
<span class="line"><span>    T bar;</span></span>
<span class="line"><span>    void doSth(T param) {</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Foo&lt;String&gt; f1;</span></span>
<span class="line"><span>Foo&lt;Integer&gt; f2;</span></span></code></pre></div><p>在编译后的字节码文件中，会把泛型的信息擦除掉：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class Foo {</span></span>
<span class="line"><span>    Object bar;</span></span>
<span class="line"><span>    void doSth(Object param) {</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span></code></pre></div><p>也就是说，在代码中的Foo&lt;String&gt; 和 Foo&lt;Integer&gt;使用的类，经过编译后都是同一个类。</p><p>所以说泛型技术实际上是Java语言的一颗语法糖，因为泛型经过编译器处理之后就被擦除了。</p><p>这种擦除的过程，被称之为——类型擦除。所以类型擦除指的是通过类型参数合并，将泛型类型实例关联到同一份字节码上。编译器只为泛型类型生成一份字节码，并将其实例关联到这份字节码上。类型擦除的关键在于从泛型类型中清除类型参数的相关信息，并且在必要的时候添加类型检查和类型转换的方法。</p><p><strong>类型擦除可以简单的理解为将泛型java代码转换为普通java代码，只不过编译器更直接点，将泛型java代码直接转换成普通java字节码。</strong></p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="c语言对泛型的支持" tabindex="-1">C语言对泛型的支持 <a class="header-anchor" href="#c语言对泛型的支持" aria-label="Permalink to &quot;C语言对泛型的支持&quot;">​</a></h2><p>泛型是一种编程范式，在不同的语言和编译器中的实现和支持方式都不一样。</p><p>通常情况下，一个编译器处理泛型有多种方式，在C++中，当编译器对以下代码编译时：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>template&lt;typename T&gt;</span></span>
<span class="line"><span>struct Foo</span></span>
<span class="line"><span>{</span></span>
<span class="line"><span>    T bar;</span></span>
<span class="line"><span>    void doSth(T param) {</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span>
<span class="line"><span></span></span>
<span class="line"><span>Foo&lt;int&gt; f1;</span></span>
<span class="line"><span>Foo&lt;float&gt; f2;</span></span></code></pre></div><p>当编译器对其进行编译时，编译器发现要用到Foo&lt;int&gt;和Foo&lt;float&gt;，这时候就会为每一个泛型类新生成一份执行代码。相当于新创建了如下两个类：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>struct FooInt</span></span>
<span class="line"><span>{</span></span>
<span class="line"><span>    int bar;</span></span>
<span class="line"><span>    void doSth(int param) {</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span>
<span class="line"><span></span></span>
<span class="line"><span>struct FooFloat</span></span>
<span class="line"><span>{</span></span>
<span class="line"><span>    float bar;</span></span>
<span class="line"><span>    void doSth(float param) {</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span></code></pre></div><p>这种做法，用起来的时候很方便，只需要根据具体类型找到具体的的类和方法就行了。但是问题是，当我们多次使用不同类型的模板时，就会创建出来的很多新的类，就会导致代码膨胀。</p>`,18)])])}const g=s(l,[["render",t]]);export{b as __pageData,g as default};
