import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"Java中的对象一定在堆上分配内存吗？","description":"","frontmatter":{"title":"Java中的对象一定在堆上分配内存吗？","tags":["JVM"]},"headers":[],"relativePath":"posts/article-035c24e971d74a.md","filePath":"posts/article-035c24e971d74a.md"}'),l={name:"posts/article-035c24e971d74a.md"};function i(t,a,c,o,r,d){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="java中的对象一定在堆上分配内存吗" tabindex="-1">Java中的对象一定在堆上分配内存吗？ <a class="header-anchor" href="#java中的对象一定在堆上分配内存吗" aria-label="Permalink to &quot;Java中的对象一定在堆上分配内存吗？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>不一定，在HotSpot虚拟机中，存在JIT优化的机制，JIT优化中可能会进行逃逸分析，当经过逃逸分析发现某一个局部对象没有逃逸到线程和方法外的话，那么这个对象就可能不会在堆上分配内存，而是进行栈上分配。</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h3 id="逃逸分析" tabindex="-1">逃逸分析 <a class="header-anchor" href="#逃逸分析" aria-label="Permalink to &quot;逃逸分析&quot;">​</a></h3><p><a href="./article-5fd85e01e356e4.html#S0gWS">简单介绍一下JIT优化技术？</a></p><h3 id="标量替换" tabindex="-1">标量替换 <a class="header-anchor" href="#标量替换" aria-label="Permalink to &quot;标量替换&quot;">​</a></h3><p>标量（Scalar）是指一个无法再分解成更小的数据的数据。Java中的原始数据类型就是标量。相对的，那些还可以分解的数据叫做聚合量（Aggregate），Java中的对象就是聚合量，因为他可以分解成其他聚合量和标量。</p><p>在JIT阶段，如果经过逃逸分析，发现一个对象不会被外界访问的话，那么经过JIT优化，就会把这个对象拆解成若干个其中包含的若干个成员变量来代替。这个过程就是标量替换。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static void main(String[] args) {</span></span>
<span class="line"><span>   alloc();</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>private static void alloc() {</span></span>
<span class="line"><span>   Point point = new Point（1,2）;</span></span>
<span class="line"><span>   System.out.println(&quot;point.x=&quot;+point.x+&quot;; point.y=&quot;+point.y);</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span>class Point{</span></span>
<span class="line"><span>    private int x;</span></span>
<span class="line"><span>    private int y;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上代码中，point对象并没有逃逸出alloc方法，并且point对象是可以拆解成标量的。那么，JIT就不会直接创建Point对象，而是直接使用两个标量int x ，int y来替代Point对象。</p><p>以上代码，经过标量替换后，就会变成：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>private static void alloc() {</span></span>
<span class="line"><span>   int x = 1;</span></span>
<span class="line"><span>   int y = 2;</span></span>
<span class="line"><span>   System.out.println(&quot;point.x=&quot;+x+&quot;; point.y=&quot;+y);</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>可以看到，Point这个聚合量经过逃逸分析后，发现他并没有逃逸，就被替换成两个标量了。那么标量替换有什么好处呢？就是可以大大减少堆内存的占用。因为一旦不需要创建对象了，那么就不再需要分配堆内存了。</p><p>标量替换为栈上分配提供了很好的基础。</p><h3 id="栈上分配" tabindex="-1">栈上分配 <a class="header-anchor" href="#栈上分配" aria-label="Permalink to &quot;栈上分配&quot;">​</a></h3><p>我们知道，在一般情况下，对象和数组元素的内存分配是在堆内存上进行的。但是随着JIT编译器的日渐成熟，很多优化使这种分配策略并不绝对。JIT编译器就可以在编译期间根据逃逸分析的结果，来决定是否可以将对象的内存分配从堆转化为栈。</p><blockquote><p>hotspot的栈上分配其实就是通过前面我们说过的标量替换实现的！</p></blockquote><p>我们来看以下代码：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public static void main(String[] args) {</span></span>
<span class="line"><span>    long a1 = System.currentTimeMillis();</span></span>
<span class="line"><span>    for (int i = 0; i &lt; 1000000; i++) {</span></span>
<span class="line"><span>        alloc();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    // 查看执行时间</span></span>
<span class="line"><span>    long a2 = System.currentTimeMillis();</span></span>
<span class="line"><span>    System.out.println(&quot;cost &quot; + (a2 - a1) + &quot; ms&quot;);</span></span>
<span class="line"><span>    // 为了方便查看堆内存中对象个数，线程sleep</span></span>
<span class="line"><span>    try {</span></span>
<span class="line"><span>        Thread.sleep(100000);</span></span>
<span class="line"><span>    } catch (InterruptedException e1) {</span></span>
<span class="line"><span>        e1.printStackTrace();</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>private static void alloc() {</span></span>
<span class="line"><span>    User user = new User();</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span></span></span>
<span class="line"><span>static class User {</span></span>
<span class="line"><span></span></span>
<span class="line"><span>}</span></span></code></pre></div><p>其实代码内容很简单，就是使用for循环，在代码中创建100万个User对象。</p><p>我们在alloc方法中定义了User对象，但是并没有在方法外部引用他。也就是说，这个对象并不会逃逸到alloc外部。经过JIT的逃逸分析之后，就可以对其内存分配进行优化。</p><p>我们指定以下JVM参数并运行：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>-Xmx4G -Xms4G -XX:+PrintGCDetails -XX:+HeapDumpOnOutOfMemoryError</span></span></code></pre></div><p>在程序打印出 <code>cost XX ms</code> 后，代码运行结束之前，我们使用<code>[jmap][1]</code>命令，来查看下当前堆内存中有多少个User对象：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>➜  ~ jps</span></span>
<span class="line"><span>2809 StackAllocTest</span></span>
<span class="line"><span>2810 Jps</span></span>
<span class="line"><span>➜  ~ jmap -histo 2809</span></span>
<span class="line"><span></span></span>
<span class="line"><span> num     #instances         #bytes  class name</span></span>
<span class="line"><span>----------------------------------------------</span></span>
<span class="line"><span>   1:           524       87282184  [I</span></span>
<span class="line"><span>   2:       1000000       16000000  StackAllocTest$User</span></span>
<span class="line"><span>   3:          6806        2093136  [B</span></span>
<span class="line"><span>   4:          8006        1320872  [C</span></span>
<span class="line"><span>   5:          4188         100512  java.lang.String</span></span>
<span class="line"><span>   6:           581          66304  java.lang.Class</span></span></code></pre></div><p>从上面的jmap执行结果中我们可以看到，堆中共创建了100万个<code>StackAllocTest$User</code>实例。</p><p>在关闭逃避分析的情况下（-XX:-DoEscapeAnalysis），虽然在alloc方法中创建的User对象并没有逃逸到方法外部，但是还是被分配在堆内存中。也就说，如果没有JIT编译器优化，没有逃逸分析技术，正常情况下就应该是这样的。即所有对象都分配到堆内存中。</p><p>接下来，我们开启逃逸分析，再来执行下以上代码。</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>-Xmx4G -Xms4G -XX:+DoEscapeAnalysis -XX:+PrintGCDetails -XX:+HeapDumpOnOutOfMemoryError</span></span></code></pre></div><p>在程序打印出 <code>cost XX ms</code> 后，代码运行结束之前，我们使用<code>jmap</code>命令，来查看下当前堆内存中有多少个User对象：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>➜  ~ jps</span></span>
<span class="line"><span>709</span></span>
<span class="line"><span>2858 Launcher</span></span>
<span class="line"><span>2859 StackAllocTest</span></span>
<span class="line"><span>2860 Jps</span></span>
<span class="line"><span>➜  ~ jmap -histo 2859</span></span>
<span class="line"><span></span></span>
<span class="line"><span> num     #instances         #bytes  class name</span></span>
<span class="line"><span>----------------------------------------------</span></span>
<span class="line"><span>   1:           524      101944280  [I</span></span>
<span class="line"><span>   2:          6806        2093136  [B</span></span>
<span class="line"><span>   3:         83619        1337904  StackAllocTest$User</span></span>
<span class="line"><span>   4:          8006        1320872  [C</span></span>
<span class="line"><span>   5:          4188         100512  java.lang.String</span></span>
<span class="line"><span>   6:           581          66304  java.lang.Class</span></span></code></pre></div><p>从以上打印结果中可以发现，开启了逃逸分析之后（-XX:+DoEscapeAnalysis），在堆内存中只有8万多个<code>StackAllocTest$User</code>对象。也就是说在经过JIT优化之后，堆内存中分配的对象数量，从100万降到了8万。</p><blockquote><p>除了以上通过jmap验证对象个数的方法以外，读者还可以尝试将堆内存调小，然后执行以上代码，根据GC的次数来分析，也能发现，开启了逃逸分析之后，在运行期间，GC次数会明显减少。正是因为很多堆上分配被优化成了栈上分配，所以GC次数有了明显的减少。</p></blockquote><h2 id="" tabindex="-1"><a class="header-anchor" href="#" aria-label="Permalink to &quot;&quot;">​</a></h2>`,35)])])}const m=s(l,[["render",i]]);export{u as __pageData,m as default};
