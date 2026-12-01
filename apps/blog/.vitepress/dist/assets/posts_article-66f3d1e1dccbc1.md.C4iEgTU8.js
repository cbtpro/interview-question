import{_ as a,o as s,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const h=JSON.parse('{"title":"JDK9中对字符串的拼接做了什么优化？","description":"","frontmatter":{"title":"JDK9中对字符串的拼接做了什么优化？","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-66f3d1e1dccbc1.md","filePath":"posts/article-66f3d1e1dccbc1.md"}'),l={name:"posts/article-66f3d1e1dccbc1.md"};function i(t,n,o,c,d,r){return s(),p("div",null,[...n[0]||(n[0]=[e(`<h1 id="jdk-9中对字符串的拼接做了什么优化" tabindex="-1">JDK 9中对字符串的拼接做了什么优化？ <a class="header-anchor" href="#jdk-9中对字符串的拼接做了什么优化" aria-label="Permalink to &quot;JDK 9中对字符串的拼接做了什么优化？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>在JDK 9之前，字符串拼接通常使用<code>+</code>进行（也有其他的，我们不做展开了），<code>+</code>的实现其实是基于<code>StringBuilder</code>的。具体参考：</p><p><a href="./article-60b565894d2d9c.html#rBBk1">String、StringBuilder和StringBuffer的区别？</a></p><p>这个过程其实是比较低效的，因为整个过程包含了创建<code>StringBuilder</code>对象，通过调用<code>append</code>方法拼接字符串，最后通过<code>toString</code>方法转换成最终的字符串等多个操作。所以才有个规范说不要在 for 循环中用+来拼接字符串的。</p><p>但是，这个其实在 JDK 9中已经被修改了。JDK 9引入了<code>StringConcatFactory</code>。这玩意被推出的的主要目标是提供一种灵活且高效的方式来拼接字符串，代替之前的 <code>StringBuilder</code> 或 <code>StringBuffer</code> 的静态编译方法。</p><p><code>StringConcatFactory</code>是基于<code>invokedynamic</code>指令实现的。</p><blockquote><p>是 Java 7 中引入的一种动态类型指令，允许 JVM 在运行时动态解析和调用方法。</p></blockquote><p>也就说，利用<code>invokedynamic</code>的特性，将字符串拼接的操作<strong>延迟到运行时</strong>，而不是在编译时固定使用<code>StringBuilder</code>。（前面的链接中我们做过反编译，可见+转成 StringBuilder是编译的时候就确定了的。）</p><p>这就使得，JVM可以在运行时根据实际的场景选择最优的拼接策略，可能是使用<code>StringBuilder</code>、<code>StringBuffer</code>、或者其他更高效的方法。</p><p>在 <a href="https://github.com/zxiaofan/JDK/blob/master/JDK1.9/src/java.base/java/lang/invoke/StringConcatFactory.java#L126" target="_blank" rel="noreferrer">JDK 9</a>中（后续版本会有所变化，1.9 看的比较清楚），支持的拼接策略有以下几个：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>private enum Strategy {</span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 使用 StringBuilder 进行字符串拼接，但不预估所需的存储空间。</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    BC_SB,</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 使用 StringBuilder 进行字符串拼接，同时尝试估计所需的存储空间，以优化性能。</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    BC_SB_SIZED,</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 使用 StringBuilder 进行字符串拼接，且能够精确计算出所需的存储空间，以实现最高的效率。</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    BC_SB_SIZED_EXACT,</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 基于 MethodHandle 技术，使用 StringBuilder 进行拼接，并尝试预估所需的存储空间。</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    MH_SB_SIZED,</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 基于 MethodHandle 技术，使用 StringBuilder 进行拼接，并精确计算所需的存储空间。</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    MH_SB_SIZED_EXACT,</span></span>
<span class="line"><span></span></span>
<span class="line"><span>    /**</span></span>
<span class="line"><span>     * 通过 MethodHandle 技术，直接从输入参数构建一个字节数组，并准确计算出所需的存储空间，以实现高效的字符串拼接。</span></span>
<span class="line"><span>     */</span></span>
<span class="line"><span>    MH_INLINE_SIZED_EXACT</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>StringBuilder你不陌生，<code>MethodHandle</code> 是啥？他 Java 7 开始引入的特性，它提供了一种灵活且高效的方法来直接操作方法、构造函数和字段的调用。</p><p>它与反射相似，但提供了更高的性能和更低的使用限制。<code>MethodHandle</code> 是一种非常底层的机制，允许开发者在运行时动态查找和调用方法，无论方法的访问权限如何。</p><p>使用 <code>MethodHandles.lookup()</code> 获取一个 <code>Lookup</code> 实例，然后使用这个实例来查找特定的方法。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>import java.lang.invoke.MethodHandle;</span></span>
<span class="line"><span>import java.lang.invoke.MethodHandles;</span></span>
<span class="line"><span>import java.lang.invoke.MethodType;</span></span>
<span class="line"><span></span></span>
<span class="line"><span>public class MethodHandleExample {</span></span>
<span class="line"><span>    public static void main(String[] args) throws Throwable {</span></span>
<span class="line"><span>        MethodHandles.Lookup lookup = MethodHandles.lookup();</span></span>
<span class="line"><span>        MethodType methodType = MethodType.methodType(String.class, int.class, int.class);</span></span>
<span class="line"><span>        MethodHandle mh = lookup.findVirtual(String.class, &quot;substring&quot;, methodType);</span></span>
<span class="line"><span>        </span></span>
<span class="line"><span>        String str = &quot;Hello, World!&quot;;</span></span>
<span class="line"><span>        String result = (String) mh.invokeExact(str, 7, 12);</span></span>
<span class="line"><span>        System.out.println(result);  // Outputs &quot;World&quot;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>使用 <code>invoke</code>, <code>invokeExact</code>, 或者其他形式的 <code>invoke</code> 方法来调用 <code>MethodHandle</code>。</p>`,17)])])}const g=a(l,[["render",i]]);export{h as __pageData,g as default};
