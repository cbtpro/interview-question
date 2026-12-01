import{_ as a,o as i,c as n,a7 as l}from"./chunks/framework.CawFhvtN.js";const o=JSON.parse('{"title":"请分别写出一个Java堆、栈、元空间溢出的代码","description":"","frontmatter":{"title":"请分别写出一个Java堆、栈、元空间溢出的代码","tags":["编程题"]},"headers":[],"relativePath":"posts/article-c1754994364031.md","filePath":"posts/article-c1754994364031.md"}'),t={name:"posts/article-c1754994364031.md"};function e(p,s,h,E,r,c){return i(),n("div",null,[...s[0]||(s[0]=[l(`<h1 id="请分别写出一个java堆、栈、元空间溢出的代码" tabindex="-1">请分别写出一个Java堆、栈、元空间溢出的代码 <a class="header-anchor" href="#请分别写出一个java堆、栈、元空间溢出的代码" aria-label="Permalink to &quot;请分别写出一个Java堆、栈、元空间溢出的代码&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><h3 id="java堆溢出" tabindex="-1">Java堆溢出 <a class="header-anchor" href="#java堆溢出" aria-label="Permalink to &quot;Java堆溢出&quot;">​</a></h3><p>Java堆用于存储对象实例。堆溢出通常是由于创建了太多对象，而没有足够的堆内存来存储这些对象。</p><p>我们只需要写一个死循环， 在里面不断地创建对象就行了。一直运行下去，就会导致OOM</p><div class="language-latex vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">latex</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import java.util.ArrayList;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import java.util.List;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class HeapOverflow {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public static void main(String[] args) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        List&lt;Object&gt; objects = new ArrayList&lt;&gt;();</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        while (true) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            objects.add(new Object()); // 不断创建对象并保留引用</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h3 id="java-栈溢出" tabindex="-1">Java 栈溢出 <a class="header-anchor" href="#java-栈溢出" aria-label="Permalink to &quot;Java 栈溢出&quot;">​</a></h3><p>Java栈用于存储局部变量和方法调用。栈溢出通常是因为过深的方法调用，如递归调用没有正确的终止条件。</p><div class="language-latex vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">latex</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class StackOverflow {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public static void main(String[] args) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        recursiveMethod(1); // 递归调用，没有终止条件</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    private static void recursiveMethod(int i) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        recursiveMethod(i);</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h3 id="元空间溢出" tabindex="-1">元空间溢出 <a class="header-anchor" href="#元空间溢出" aria-label="Permalink to &quot;元空间溢出&quot;">​</a></h3><p>元空间用于存储类的元数据。元空间溢出通常是由于加载了太多类或者类的元数据过大。</p><div class="language-latex vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">latex</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">import javassist.ClassPool;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">public class MetaspaceOverflow {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    public static void main(String[] args) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        ClassPool classPool = ClassPool.getDefault();</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        for (int i = 0; ; i++) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">            classPool.makeClass(&quot;Class&quot; + i).toClass(); // 动态创建大量的类</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p>对于元空间溢出的示例，需要使用javassist这个第三方库来动态创建类。你可以通过 Maven 将 javassist 添加到项目依赖中。</p>`,13)])])}const d=a(t,[["render",e]]);export{o as __pageData,d as default};
