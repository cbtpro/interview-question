import{_ as s,o as n,c as p,a7 as e}from"./chunks/framework.CawFhvtN.js";const u=JSON.parse('{"title":"JDK新版本中都有哪些新特性？","description":"","frontmatter":{"title":"JDK新版本中都有哪些新特性？","tags":["Java基础"]},"headers":[],"relativePath":"posts/article-e7359187fc550b.md","filePath":"posts/article-e7359187fc550b.md"}'),t={name:"posts/article-e7359187fc550b.md"};function l(i,a,c,o,d,r){return n(),p("div",null,[...a[0]||(a[0]=[e(`<h1 id="jdk新版本中都有哪些新特性" tabindex="-1">JDK新版本中都有哪些新特性？ <a class="header-anchor" href="#jdk新版本中都有哪些新特性" aria-label="Permalink to &quot;JDK新版本中都有哪些新特性？&quot;">​</a></h1><h1 id="典型回答" tabindex="-1">典型回答 <a class="header-anchor" href="#典型回答" aria-label="Permalink to &quot;典型回答&quot;">​</a></h1><p>JDK 8中推出了Lambda表达式、Stream、Optional、新的日期API等</p><p>JDK 9中推出了模块化</p><p>JDK 10中推出了本地变量类型推断</p><p>JDK 12中增加了switch表达式</p><p>JDK 13中增加了text block</p><p>JDK 14中增加了Records</p><p>JDK 14中增加了instance模式匹配</p><p>JDK 15中增加了封闭类</p><p>JDK 17中扩展了switch模式匹配</p><p>JDK 21中增加了协程</p><p>（以上没有把所有版本都列出是因为某些版本的特性并不重要，或者开发者不太需要关注）</p><h1 id="扩展知识" tabindex="-1">扩展知识 <a class="header-anchor" href="#扩展知识" aria-label="Permalink to &quot;扩展知识&quot;">​</a></h1><h2 id="本地变量类型推断" tabindex="-1">本地变量类型推断 <a class="header-anchor" href="#本地变量类型推断" aria-label="Permalink to &quot;本地变量类型推断&quot;">​</a></h2><p>在Java 10之前版本中，我们想定义定义局部变量时。我们需要在赋值的左侧提供显式类型，并在赋值的右边提供实现类型：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>MyObject value = new MyObject();</span></span></code></pre></div><p>在Java 10中，提供了本地变量类型推断的功能，可以通过var声明变量：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>var value = new MyObject();</span></span></code></pre></div><p>本地变量类型推断将引入“var”关键字，而不需要显式的规范变量的类型。</p><p>其实，所谓的本地变量类型推断，也是Java 10提供给开发者的语法糖。</p><p>虽然我们在代码中使用var进行了定义，但是对于虚拟机来说他是不认识这个var的，在java文件编译成class文件的过程中，会进行解糖，使用变量真正的类型来替代var</p><h2 id="switch-表达式" tabindex="-1">Switch 表达式 <a class="header-anchor" href="#switch-表达式" aria-label="Permalink to &quot;Switch 表达式&quot;">​</a></h2><p>在JDK 12中引入了Switch表达式作为预览特性。并在Java 13中修改了这个特性，引入了yield语句，用于返回值。</p><p>而在之后的Java 14中，这一功能正式作为标准功能提供出来。</p><p>在以前，我们想要在switch中返回内容，还是比较麻烦的，一般语法如下：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>int i;</span></span>
<span class="line"><span>switch (x) {</span></span>
<span class="line"><span>    case &quot;1&quot;:</span></span>
<span class="line"><span>        i=1;</span></span>
<span class="line"><span>        break;</span></span>
<span class="line"><span>    case &quot;2&quot;:</span></span>
<span class="line"><span>        i=2;</span></span>
<span class="line"><span>        break;</span></span>
<span class="line"><span>    default:</span></span>
<span class="line"><span>        i = x.length();</span></span>
<span class="line"><span>        break;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>在JDK13中使用以下语法：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>int i = switch (x) {</span></span>
<span class="line"><span>    case &quot;1&quot; -&gt; 1;</span></span>
<span class="line"><span>    case &quot;2&quot; -&gt; 2;</span></span>
<span class="line"><span>    default -&gt; {</span></span>
<span class="line"><span>        int len = args[1].length();</span></span>
<span class="line"><span>        yield len;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span></code></pre></div><p>或者</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>int i = switch (x) {</span></span>
<span class="line"><span>    case &quot;1&quot;: yield 1;</span></span>
<span class="line"><span>    case &quot;2&quot;: yield 2;</span></span>
<span class="line"><span>    default: {</span></span>
<span class="line"><span>        int len = args[1].length();</span></span>
<span class="line"><span>        yield len;</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>};</span></span></code></pre></div><p>在这之后，switch中就多了一个关键字用于跳出switch块了，那就是yield，他用于返回一个值。</p><p>和return的区别在于：return会直接跳出当前循环或者方法，而yield只会跳出当前switch块。</p><h2 id="text-blocks" tabindex="-1">Text Blocks <a class="header-anchor" href="#text-blocks" aria-label="Permalink to &quot;Text Blocks&quot;">​</a></h2><p>Java 13中提供了一个Text Blocks的预览特性，并且在Java 14中提供了第二个版本的预览。</p><p>text block，文本块，是一个多行字符串文字，它避免了对大多数转义序列的需要，以可预测的方式自动格式化字符串，并在需要时让开发人员控制格式。</p><p>我们以前从外部copy一段文本串到Java中，会被自动转义，如有一段以下字符串：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span> &lt;html&gt;</span></span>
<span class="line"><span>  &lt;body&gt;</span></span>
<span class="line"><span>      &lt;p&gt;Hello, world&lt;/p&gt;</span></span>
<span class="line"><span>  &lt;/body&gt;</span></span>
<span class="line"><span>&lt;/html&gt;</span></span></code></pre></div><p>将其复制到Java的字符串中，会展示成以下内容：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&quot;&lt;html&gt;\\n&quot; +</span></span>
<span class="line"><span>&quot;    &lt;body&gt;\\n&quot; +</span></span>
<span class="line"><span>&quot;        &lt;p&gt;Hello, world&lt;/p&gt;\\n&quot; +</span></span>
<span class="line"><span>&quot;    &lt;/body&gt;\\n&quot; +</span></span>
<span class="line"><span>&quot;&lt;/html&gt;\\n&quot;;</span></span></code></pre></div><p>即被自动进行了转义，这样的字符串看起来不是很直观，在JDK 13中，就可以使用以下语法了：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>&quot;&quot;&quot;</span></span>
<span class="line"><span>&lt;html&gt;</span></span>
<span class="line"><span>  &lt;body&gt;</span></span>
<span class="line"><span>      &lt;p&gt;Hello, world&lt;/p&gt;</span></span>
<span class="line"><span>  &lt;/body&gt;</span></span>
<span class="line"><span>&lt;/html&gt;</span></span>
<span class="line"><span>&quot;&quot;&quot;;</span></span></code></pre></div><p>使用<code>&quot;&quot;&quot;</code>作为文本块的开始符合结束符，在其中就可以放置多行的字符串，不需要进行任何转义。看起来就十分清爽了。</p><p>如常见的SQL语句：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>String query = &quot;&quot;&quot;</span></span>
<span class="line"><span>    SELECT \`EMP_ID\`, \`LAST_NAME\` FROM \`EMPLOYEE_TB\`</span></span>
<span class="line"><span>    WHERE \`CITY\` = &#39;INDIANAPOLIS&#39;</span></span>
<span class="line"><span>    ORDER BY \`EMP_ID\`, \`LAST_NAME\`;</span></span>
<span class="line"><span>&quot;&quot;&quot;;</span></span></code></pre></div><p>看起来就比较直观，清爽了。</p><h2 id="records" tabindex="-1">Records <a class="header-anchor" href="#records" aria-label="Permalink to &quot;Records&quot;">​</a></h2><p>Java 14 中便包含了一个新特性：EP 359: Records，</p><p>Records的目标是扩展Java语言语法，Records为声明类提供了一种紧凑的语法，用于创建一种类中是“字段，只是字段，除了字段什么都没有”的类。</p><p>通过对类做这样的声明，编译器可以通过自动创建所有方法并让所有字段参与hashCode()等方法。这是JDK 14中的一个预览特性。</p><p>使用record关键字可以定义一个记录：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>record Person (String firstName, String lastName) {}</span></span></code></pre></div><p>record 解决了使用类作为数据包装器的一个常见问题。纯数据类从几行代码显著地简化为一行代码。（详见：Java 14 发布了，不使用”class”也能定义类了？还顺手要干掉Lombok！）</p><h2 id="封闭类" tabindex="-1">封闭类 <a class="header-anchor" href="#封闭类" aria-label="Permalink to &quot;封闭类&quot;">​</a></h2><p>在Java 15之前，Java认为&quot;代码重用&quot;始终是一个终极目标，所以，一个类和接口都可以被任意的类实现或继承。</p><p>但是，在很多场景中，这样做是容易造成错误的，而且也不符合物理世界的真实规律。</p><p>例如，假设一个业务领域只适用于汽车和卡车，而不适用于摩托车。</p><p>在Java中创建Vehicle抽象类时，应该只允许Car和Truck类扩展它。</p><p>通过这种方式，我们希望确保在域内不会出现误用Vehicle抽象类的情况。</p><p>为了解决类似的问题，在Java 15中引入了一个新的特性——密闭。</p><p>想要定义一个密闭接口，可以将sealed修饰符应用到接口的声明中。然后，permit子句指定允许实现密闭接口的类：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public sealed interface Service permits Car, Truck {</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>以上代码定义了一个密闭接口Service，它规定只能被Car和Truck两个类实现。</p><p>与接口类似，我们可以通过使用相同的sealed修饰符来定义密闭类：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>public abstract sealed class Vehicle permits Car, Truck {</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>通过密闭特性，我们定义出来的Vehicle类只能被Car和Truck继承。</p><h2 id="instanceof-模式匹配" tabindex="-1">instanceof 模式匹配 <a class="header-anchor" href="#instanceof-模式匹配" aria-label="Permalink to &quot;instanceof 模式匹配&quot;">​</a></h2><p>instanceof是Java中的一个关键字，我们在对类型做强制转换之前，会使用instanceof做一次判断，例如：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>if (animal instanceof Cat) {</span></span>
<span class="line"><span>    Cat cat = (Cat) animal;</span></span>
<span class="line"><span>    cat.miaow();</span></span>
<span class="line"><span>} else if (animal instanceof Dog) {</span></span>
<span class="line"><span>    Dog dog = (Dog) animal;</span></span>
<span class="line"><span>    dog.bark();</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>Java 14带来了改进版的instanceof操作符，这意味着我们可以用更简洁的方式写出之前的代码例子：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>if (animal instanceof Cat cat) {</span></span>
<span class="line"><span>    cat.miaow();</span></span>
<span class="line"><span>} else if(animal instanceof Dog dog) {</span></span>
<span class="line"><span>    dog.bark();</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>我们都不难发现这种写法大大简化了代码，省略了显式强制类型转换的过程，可读性也大大提高了。</p><h2 id="switch-模式匹配" tabindex="-1">switch 模式匹配 <a class="header-anchor" href="#switch-模式匹配" aria-label="Permalink to &quot;switch 模式匹配&quot;">​</a></h2><p>基于instanceof模式匹配这个特性，我们可以使用如下方式来对对象o进行处理：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>static String formatter(Object o) {</span></span>
<span class="line"><span>    String formatted = &quot;unknown&quot;;</span></span>
<span class="line"><span>    if (o instanceof Integer i) {</span></span>
<span class="line"><span>        formatted = String.format(&quot;int %d&quot;, i);</span></span>
<span class="line"><span>    } else if (o instanceof Long l) {</span></span>
<span class="line"><span>        formatted = String.format(&quot;long %d&quot;, l);</span></span>
<span class="line"><span>    } else if (o instanceof Double d) {</span></span>
<span class="line"><span>        formatted = String.format(&quot;double %f&quot;, d);</span></span>
<span class="line"><span>    } else if (o instanceof String s) {</span></span>
<span class="line"><span>        formatted = String.format(&quot;String %s&quot;, s);</span></span>
<span class="line"><span>    }</span></span>
<span class="line"><span>    return formatted;</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>可以看到，这里使用了很多if-else，其实，Java中给我们提供了一个多路比较的工具，那就是switch，而且从Java 14开始支持switch表达式，但switch的功能一直都是非常有限的。</p><p>在Java 17中，Java的工程师们扩展了switch语句和表达式，使其可以适用于任何类型，并允许case标签中不仅带有变量，还能带有模式匹配。我们就可以更清楚、更可靠地重写上述代码，例如：</p><div class="language-plain vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">plain</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>static String formatterPatternSwitch(Object o) {</span></span>
<span class="line"><span>    return switch (o) {</span></span>
<span class="line"><span>        case Integer i -&gt; String.format(&quot;int %d&quot;, i);</span></span>
<span class="line"><span>        case Long l    -&gt; String.format(&quot;long %d&quot;, l);</span></span>
<span class="line"><span>        case Double d  -&gt; String.format(&quot;double %f&quot;, d);</span></span>
<span class="line"><span>        case String s  -&gt; String.format(&quot;String %s&quot;, s);</span></span>
<span class="line"><span>        default        -&gt; o.toString();</span></span>
<span class="line"><span>    };</span></span>
<span class="line"><span>}</span></span></code></pre></div><p>可以看到，以上的switch处理的是一个Object类型，而且case中也不再是精确的值匹配，而是模式匹配了。</p><h2 id="虚拟线程" tabindex="-1">虚拟线程 <a class="header-anchor" href="#虚拟线程" aria-label="Permalink to &quot;虚拟线程&quot;">​</a></h2><p><a href="./article-9dda5b58d33532.html">JDK19 中的虚拟线程是怎么回事？</a></p>`,81)])])}const g=s(t,[["render",l]]);export{u as __pageData,g as default};
