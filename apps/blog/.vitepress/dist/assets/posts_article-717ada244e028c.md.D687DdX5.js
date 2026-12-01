import{_ as s,o as n,c as t,a7 as p}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"Lambda表达式是如何实现的？","description":"","frontmatter":{"title":"Lambda表达式是如何实现的？","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-717ada244e028c.md","filePath":"posts/article-717ada244e028c.md"}'),e={name:"posts/article-717ada244e028c.md"};function l(i,a,c,o,r,m){return n(),t("div",null,[...a[0]||(a[0]=[p(`<h1 id="lambda表达式是如何实现的" tabindex="-1">Lambda表达式是如何实现的？ <a class="header-anchor" href="#lambda表达式是如何实现的" aria-label="Permalink to &quot;Lambda表达式是如何实现的？&quot;">​</a></h1><p>关于lambda表达式，有人可能会有质疑，因为网上有人说他并不是语法糖。其实我想纠正下这个说法。<strong>Labmda表达式不是匿名内部类的语法糖，但是他也是一个语法糖。实现方式其实是依赖了几个JVM底层提供的lambda相关api。</strong></p><p>先来看一个简单的lambda表达式。遍历一个list：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static void main(String... args) {</span></span>
<span class="line"><span>    List&lt;String&gt; strList = ImmutableList.of(&quot;example&quot;, &quot;项目：example&quot;, &quot;博客：www.example.com&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    strList.forEach( s -&gt; { System.out.println(s); } );</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>为啥说他并不是内部类的语法糖呢，前面讲内部类我们说过，内部类在编译之后会有两个class文件，但是，包含lambda表达式的类编译后只有一个文件。</p><p><a href="./article-ddff0c54dfe492.html#af6ab5d6">说几个常见的语法糖？</a></p><p>反编译后代码如下:</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static /* varargs */ void main(String ... args) {</span></span>
<span class="line"><span>    ImmutableList strList = ImmutableList.of((Object)&quot;example&quot;, (Object)&quot;\\u516c\\u4f17\\u53f7\\uff1aexample&quot;, (Object)&quot;\\u535a\\u5ba2\\uff1awww.example.com&quot;);</span></span>
<span class="line"><span>    strList.forEach((Consumer&lt;String&gt;)LambdaMetafactory.metafactory(null, null, null, (Ljava/lang/Object;)V, lambda$main$0(java.lang.String ), (Ljava/lang/String;)V)());</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>private static /* synthetic */ void lambda$main$0(String s) {</span></span>
<span class="line"><span>    System.out.println(s);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>可以看到，在<code>forEach</code>方法中，其实是调用了<code>java.lang.invoke.LambdaMetafactory#metafactory</code>方法，该方法的第5个参数implMethod指定了方法实现。可以看到这里其实是调用了一个<code>lambda$main$0</code>方法进行了输出。</p><p>再来看一个稍微复杂一点的，先对List进行过滤，然后再输出：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static void main(String... args) {</span></span>
<span class="line"><span>    List&lt;String&gt; strList = ImmutableList.of(&quot;example&quot;, &quot;项目：example&quot;, &quot;博客：www.example.com&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    List exampleList = strList.stream().filter(string -&gt; string.contains(&quot;example&quot;)).collect(Collectors.toList());</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    exampleList.forEach( s -&gt; { System.out.println(s); } );</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>反编译后代码如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static /* varargs */ void main(String ... args) {</span></span>
<span class="line"><span>    ImmutableList strList = ImmutableList.of((Object)&quot;example&quot;, (Object)&quot;\\u516c\\u4f17\\u53f7\\uff1aexample&quot;, (Object)&quot;\\u535a\\u5ba2\\uff1awww.example.com&quot;);</span></span>
<span class="line"><span>    List&lt;Object&gt; exampleList = strList.stream().filter((Predicate&lt;String&gt;)LambdaMetafactory.metafactory(null, null, null, (Ljava/lang/Object;)Z, lambda$main$0(java.lang.String ), (Ljava/lang/String;)Z)()).collect(Collectors.toList());</span></span>
<span class="line"><span>    exampleList.forEach((Consumer&lt;Object&gt;)LambdaMetafactory.metafactory(null, null, null, (Ljava/lang/Object;)V, lambda$main$1(java.lang.Object ), (Ljava/lang/Object;)V)());</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>private static /* synthetic */ void lambda$main$1(Object s) {</span></span>
<span class="line"><span>    System.out.println(s);</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>private static /* synthetic */ boolean lambda$main$0(String string) {</span></span>
<span class="line"><span>    return string.contains(&quot;example&quot;);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>两个lambda表达式分别调用了<code>lambda$main$1</code>和<code>lambda$main$0</code>两个方法。</p><p><strong>所以，lambda表达式的实现其实是依赖了一些底层的api，在编译阶段，编译器会把lambda表达式进行解糖，转换成调用内部api的方式。</strong></p>`,15)])])}const b=s(e,[["render",l]]);export{u as __pageData,b as default};
