import{_ as s,o as n,c as p,a7 as l}from"./chunks/framework.CawFhvtN.js";const e="/media/JVM/6bdd078fac355e.png",g=JSON.parse('{"title":"什么是编译和反编译？","description":"","frontmatter":{"title":"什么是编译和反编译？","tags":["JVM"]},"headers":[],"relativePath":"posts/article-d17bd981e77bca.md","filePath":"posts/article-d17bd981e77bca.md"}'),i={name:"posts/article-d17bd981e77bca.md"};function t(c,a,o,r,d,u){return n(),p("div",null,[...a[0]||(a[0]=[l('<h1 id="什么是编译和反编译" tabindex="-1">什么是编译和反编译？ <a class="header-anchor" href="#什么是编译和反编译" aria-label="Permalink to &quot;什么是编译和反编译？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>编程语言（Programming Language）分为低级语言（Low-level Language）和高级语言（High-level Language）。</p><p>机器语言（Machine Language）和汇编语言（Assembly Language）属于低级语言，直接用计算机指令编写程序。</p><p>而C、C++、Java、Python等属于高级语言。<strong>低级语言是计算机认识的语言、高级语言是程序员认识的语言。</strong></p><p><strong>将便于人编写、阅读、维护的高级计算机语言所写作的源代码程序，翻译为计算机能解读、运行的低阶机器语言的程序的过程就是编译</strong>。负责这一过程的处理的工具叫做编译器。</p><p>我们可以通过javac命令将Java程序的源代码编译成Java字节码，即我们常说的class文件。这是我们通常意义上理解的编译。但是，字节码并不是机器语言，要想让机器能够执行，还需要把字节码翻译成机器指令。这个过程是Java虚拟机做的，这个过程也叫编译。是更深层次的编译。</p><p>在编译原理中，把源代码翻译成机器指令，一般要经过以下几个重要步骤：</p><p><img src="'+e+`" alt="1694948851030-4fc1dc4d-feb0-49a7-a6dd-3878b1f252c2.png"></p><p><strong>我们可以把将.java文件编译成.class的编译过程称之为前端编译。把将.class文件翻译成机器指令的编译过程称之为后端编译。</strong></p><p>**反编译的过程与编译刚好相反，就是将已编译好的编程语言还原到未编译的状态，也就是找出程序语言的源代码。**就是将机器看得懂的语言转换成程序员可以看得懂的语言。Java语言中的反编译一般指将class文件转换成java文件。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="反编译工具" tabindex="-1">反编译工具 <a class="header-anchor" href="#反编译工具" aria-label="Permalink to &quot;反编译工具&quot;">​</a></h2><p>介绍3个Java的反编译工具：javap、jad和cfr</p><h3 id="javap" tabindex="-1">javap <a class="header-anchor" href="#javap" aria-label="Permalink to &quot;javap&quot;">​</a></h3><p><a href="./article-b25efcb8df3000.html">javap命令的作用是什么？</a></p><h3 id="jad" tabindex="-1">jad <a class="header-anchor" href="#jad" aria-label="Permalink to &quot;jad&quot;">​</a></h3><p>jad是一个比较不错的反编译工具，只要下载一个执行工具，就可以实现对class文件的反编译了。还是上面的源代码，使用jad反编译后内容如下：</p><p>命令：jad switchDemoString.class</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class switchDemoString</span></span>
<span class="line"><span>{</span></span>
<span class="line"><span>    public switchDemoString()</span></span>
<span class="line"><span>    {</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    public static void main(String args[])</span></span>
<span class="line"><span>    {</span></span>
<span class="line"><span>        String str = &quot;world&quot;;</span></span>
<span class="line"><span>        String s;</span></span>
<span class="line"><span>        switch((s = str).hashCode())</span></span>
<span class="line"><span>        {</span></span>
<span class="line"><span>        default:</span></span>
<span class="line"><span>            break;</span></span>
<span class="line"><span>        case 99162322:</span></span>
<span class="line"><span>            if(s.equals(&quot;hello&quot;))</span></span>
<span class="line"><span>                System.out.println(&quot;hello&quot;);</span></span>
<span class="line"><span>            break;</span></span>
<span class="line"><span>        case 113318802:</span></span>
<span class="line"><span>            if(s.equals(&quot;world&quot;))</span></span>
<span class="line"><span>                System.out.println(&quot;world&quot;);</span></span>
<span class="line"><span>            break;</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>看，这个代码你肯定看的懂，因为这不就是标准的java的源代码么。这个就很清楚的可以看到原来字符串的switch是通过equals()和hashCode()方法来实现的。</p><p>但是，jad已经很久不更新了，在对Java7生成的字节码进行反编译时，偶尔会出现不支持的问题，在对Java 8的lambda表达式反编译时就彻底失败。</p><h3 id="cfr" tabindex="-1">CFR <a class="header-anchor" href="#cfr" aria-label="Permalink to &quot;CFR&quot;">​</a></h3><p>jad很好用，但是无奈的是很久没更新了，所以只能用一款新的工具替代他，CFR是一个不错的选择，相比jad来说，他的语法可能会稍微复杂一些，但是好在他可以work。</p><p>如，我们使用cfr对刚刚的代码进行反编译。执行一下命令：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>java -jar cfr_0_125.jar switchDemoString.class --decodestringswitch false</span></span></code></pre></div><p>得到以下代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public class switchDemoString {</span></span>
<span class="line"><span>    public static void main(String[] arrstring) {</span></span>
<span class="line"><span>        String string;</span></span>
<span class="line"><span>        String string2 = string = &quot;world&quot;;</span></span>
<span class="line"><span>        int n = -1;</span></span>
<span class="line"><span>        switch (string2.hashCode()) {</span></span>
<span class="line"><span>            case 99162322: {</span></span>
<span class="line"><span>                if (!string2.equals(&quot;hello&quot;)) break;</span></span>
<span class="line"><span>                n = 0;</span></span>
<span class="line"><span>                break;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            case 113318802: {</span></span>
<span class="line"><span>                if (!string2.equals(&quot;world&quot;)) break;</span></span>
<span class="line"><span>                n = 1;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>        switch (n) {</span></span>
<span class="line"><span>            case 0: {</span></span>
<span class="line"><span>                System.out.println(&quot;hello&quot;);</span></span>
<span class="line"><span>                break;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            case 1: {</span></span>
<span class="line"><span>                System.out.println(&quot;world&quot;);</span></span>
<span class="line"><span>                break;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>通过这段代码也能得到字符串的switch是通过equals()和hashCode()方法来实现的结论。</p><p>相比Jad来说，CFR有很多参数，还是刚刚的代码，如果我们使用以下命令，输出结果就会不同：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>java -jar cfr_0_125.jar switchDemoString.class</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class switchDemoString {</span></span>
<span class="line"><span>    public static void main(String[] arrstring) {</span></span>
<span class="line"><span>        String string;</span></span>
<span class="line"><span>        switch (string = &quot;world&quot;) {</span></span>
<span class="line"><span>            case &quot;hello&quot;: {</span></span>
<span class="line"><span>                System.out.println(&quot;hello&quot;);</span></span>
<span class="line"><span>                break;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>            case &quot;world&quot;: {</span></span>
<span class="line"><span>                System.out.println(&quot;world&quot;);</span></span>
<span class="line"><span>                break;</span></span>
<span class="line"><span>            }</span></span>
<span class="line"><span>        }</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>所以--decodestringswitch表示对于switch支持string的细节进行解码。类似的还有--decodeenumswitch、--decodefinally、--decodelambdas等。在我的关于语法糖的文章中，我使用--decodelambdas对lambda表达式警进行了反编译。 源码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static void main(String... args) {</span></span>
<span class="line"><span>    List&lt;String&gt; strList = ImmutableList.of(&quot;example&quot;, &quot;项目：example&quot;, &quot;博客：www.example.com&quot;);</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    strList.forEach( s -&gt; { System.out.println(s); } );</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>java -jar cfr_0_125.jar lambdaDemo.class --decodelambdas false反编译后代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static /* varargs */ void main(String ... args) {</span></span>
<span class="line"><span>    ImmutableList strList = ImmutableList.of((Object)&quot;example&quot;, (Object)&quot;\\u516c\\u4f17\\u53f7\\uff1aexample&quot;, (Object)&quot;\\u535a\\u5ba2\\uff1awww.example.com&quot;);</span></span>
<span class="line"><span>    strList.forEach((Consumer&lt;String&gt;)LambdaMetafactory.metafactory(null, null, null, (Ljava/lang/Object;)V, lambda$main$0(java.lang.String ), (Ljava/lang/String;)V)());</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>private static /* synthetic */ void lambda$main$0(String s) {</span></span>
<span class="line"><span>    System.out.println(s);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>CFR还有很多其他参数，均用于不同场景，读者可以使用java -jar cfr_0_125.jar --help进行了解。这里不逐一介绍了。</p><h2 id="如何防止反编译" tabindex="-1">如何防止反编译 <a class="header-anchor" href="#如何防止反编译" aria-label="Permalink to &quot;如何防止反编译&quot;">​</a></h2><p>由于我们有工具可以对Class文件进行反编译，所以，对开发人员来说，如何保护Java程序就变成了一个非常重要的挑战。但是，魔高一尺、道高一丈。当然有对应的技术可以应对反编译咯。但是，这里还是要说明一点，和网络安全的防护一样，无论做出多少努力，其实都只是提高攻击者的成本而已。无法彻底防治。</p><p>典型的应对策略有以下几种：</p><ul><li>隔离Java程序 <ul><li>让用户接触不到你的Class文件</li></ul></li><li>对Class文件进行加密 <ul><li>提到破解难度</li></ul></li><li>代码混淆 <ul><li>将代码转换成功能上等价，但是难于阅读和理解的形式</li></ul></li></ul>`,40)])])}const b=s(i,[["render",t]]);export{g as __pageData,b as default};
