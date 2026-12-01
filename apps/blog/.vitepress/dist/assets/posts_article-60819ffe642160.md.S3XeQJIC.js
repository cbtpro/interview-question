import{_ as n,o as a,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const g=JSON.parse('{"title":"为什么这段代码在JDK不同版本中结果不同","description":"","frontmatter":{"title":"为什么这段代码在JDK不同版本中结果不同","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-60819ffe642160.md","filePath":"posts/article-60819ffe642160.md"}'),t={name:"posts/article-60819ffe642160.md"};function l(i,s,o,c,r,u){return a(),p("div",null,[...s[0]||(s[0]=[e(`<h1 id="为什么这段代码在jdk不同版本中结果不同" tabindex="-1">为什么这段代码在JDK不同版本中结果不同 <a class="header-anchor" href="#为什么这段代码在jdk不同版本中结果不同" aria-label="Permalink to &quot;为什么这段代码在JDK不同版本中结果不同&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>（本文并不算一道面试题，因为面试的时候很少有人问，但是这个对于理解intern的原理是比较有帮助的，所以就写了。然后有人反馈自己代码执行和我文中的不一样，可能的原因有很多，比如JDK版本不同、操作系统不同、本地编译过的其他代码也有影响等。故而如果现象不一致，可以使用一些在线的Java代码执行工具测试，如：<a href="https://www.bejson.com/runcode/java/" target="_blank" rel="noreferrer">https://www.bejson.com/runcode/java/</a> 。）</p><p>以下代码中，在JDK 1.8中，JDK 11及以上版本中执行后结果不是一样的。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>String s3 = new String(&quot;1&quot;) + new String(&quot;1&quot;);</span></span>
<span class="line"><span>s3.intern();</span></span>
<span class="line"><span>String s4 = &quot;11&quot;;</span></span>
<span class="line"><span>System.out.println(s3 == s4);</span></span></code></pre></div><p>你会发现，在JDK 1.8中，以上代码得到的结果是true，而JDK 11及以上的版本中结果却是false。</p><p>那么，再稍作修改呢？在目前的所有JDK版本中，执行以下代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>String s3 = new String(&quot;3&quot;) + new String(&quot;3&quot;);// ①</span></span>
<span class="line"><span>s3.intern();// ②</span></span>
<span class="line"><span>String s4 = &quot;33&quot;;</span></span>
<span class="line"><span>System.out.println(s3 == s4);// ③</span></span></code></pre></div><p>得到的结果也是true，你知道为什么嘛？</p><p>看这篇文章之前，请先阅读以下文章，先确保自己了解了intern的原理！！！</p><p><a href="./article-65b812885455ea.html">String中intern的原理是什么？</a></p><p>出现上述现象，肯定是因为在JDK 11 及以上的版本中，&quot;11&quot;这个字面量已经被提前存入字符串池了。那什么时候存进去的呢？（这个问题，全网应该没人提过）</p><p>经过我七七四十九天的研究，终于发现了端倪，就在以下代码中：<a href="https://github.com/zxiaofan/JDK/blob/19a6c71e52f3ecd74e4a66be5d0d552ce7175531/jdk-11.0.2/src/jdk.compiler/com/sun/tools/javac/code/Source.java" target="_blank" rel="noreferrer">Source.java</a></p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public enum Source {</span></span>
<span class="line"><span>    /** 1.0 had no inner classes, and so could not pass the JCK. */</span></span>
<span class="line"><span>    // public static final Source JDK1_0 =              new Source(&quot;1.0&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.1 did not have strictfp, and so could not pass the JCK. */</span></span>
<span class="line"><span>    // public static final Source JDK1_1 =              new Source(&quot;1.1&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.2 introduced strictfp. */</span></span>
<span class="line"><span>    JDK1_2(&quot;1.2&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.3 is the same language as 1.2. */</span></span>
<span class="line"><span>    JDK1_3(&quot;1.3&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.4 introduced assert. */</span></span>
<span class="line"><span>    JDK1_4(&quot;1.4&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.5 introduced generics, attributes, foreach, boxing, static import,</span></span>
<span class="line"><span>     *  covariant return, enums, varargs, et al. */</span></span>
<span class="line"><span>    JDK5(&quot;5&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.6 reports encoding problems as errors instead of warnings. */</span></span>
<span class="line"><span>    JDK6(&quot;6&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.7 introduced try-with-resources, multi-catch, string switch, etc. */</span></span>
<span class="line"><span>    JDK7(&quot;7&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.8 lambda expressions and default methods. */</span></span>
<span class="line"><span>    JDK8(&quot;8&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.9 modularity. */</span></span>
<span class="line"><span>    JDK9(&quot;9&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.10 local-variable type inference (var). */</span></span>
<span class="line"><span>    JDK10(&quot;10&quot;),</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /** 1.11 covers the to be determined language features that will be added in JDK 11. */</span></span>
<span class="line"><span>    JDK11(&quot;11&quot;);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>看到了么，xdm，在JDK 11 的源码中，定义了&quot;11&quot;这个字面量，那么他会提前进入到字符串池中，那么后续的intern的过程就会直接从字符串池中获取到这个字符串引用。</p><p>按照这个思路，大家可以在JDK 11中执行以下代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>String s3 = new String(&quot;1&quot;) + new String(&quot;1&quot;);</span></span>
<span class="line"><span>s3.intern();</span></span>
<span class="line"><span>String s4 = &quot;11&quot;;</span></span>
<span class="line"><span>System.out.println(s3 == s4);</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>String s3 = new String(&quot;1&quot;) + new String(&quot;2&quot;);</span></span>
<span class="line"><span>s3.intern();</span></span>
<span class="line"><span>String s4 = &quot;12&quot;;</span></span>
<span class="line"><span>System.out.println(s3 == s4);</span></span></code></pre></div><p>得到的结果就是false和true。</p><p>或者我是在JDK 21中分别执行了以下代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>String s3 = new String(&quot;2&quot;) + new String(&quot;1&quot;);</span></span>
<span class="line"><span>s3.intern();</span></span>
<span class="line"><span>String s4 = &quot;21&quot;;</span></span>
<span class="line"><span>System.out.println(s3 == s4);</span></span>
<span class="line"><span></span></span>
<span class="line"><span></span></span>
<span class="line"><span>String s3 = new String(&quot;2&quot;) + new String(&quot;2&quot;);</span></span>
<span class="line"><span>s3.intern();</span></span>
<span class="line"><span>String s4 = &quot;22&quot;;</span></span>
<span class="line"><span>System.out.println(s3 == s4);</span></span></code></pre></div><p>得到的结果就也是false和true。</p>`,21)])])}const q=n(t,[["render",l]]);export{g as __pageData,q as default};
